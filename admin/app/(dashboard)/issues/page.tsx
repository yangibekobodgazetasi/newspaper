'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Pencil, Trash2, Download, AlertTriangle, ChevronDown } from 'lucide-react';
import { api } from '@/lib/api';
import { countIssueNumbers, formatIssueNumber } from '@/lib/issues';
import { useToast } from '@/components/ui/Toast';
import { resolveBackendUrl } from '@/lib/media';
import type { Issue, Paginated } from '@/types';
import PageHeader from '@/components/ui/PageHeader';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import DataTable from '@/components/ui/DataTable';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Spinner from '@/components/ui/Spinner';
import RequirePermission from '@/components/layout/RequirePermission';
import styles from './page.module.scss';

export default function IssuesListPage() {
  return (
    <RequirePermission need="issues:view">
      <IssuesListPageInner />
    </RequirePermission>
  );
}

function IssuesListPageInner() {
  const toast = useToast();
  const [items, setItems] = useState<Issue[] | null>(null);
  const [toDelete, setToDelete] = useState<Issue | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Backend bir sahifada ko'pi bilan 50 ta son qaytaradi — yillar bo'yicha to'liq
  // guruhlash uchun barcha sahifalar ketma-ket yuklanadi.
  const load = () => {
    (async () => {
      const all: Issue[] = [];
      for (let page = 1; ; page++) {
        const data = await api.get<Paginated<Issue>>(`/admin/issues?page=${page}&pageSize=50`);
        all.push(...data.items);
        if (data.items.length === 0 || all.length >= data.total) break;
      }
      setItems(all);
    })();
  };

  // Har bir yil alohida bo'lim; joriy yil va 2025-yil bo'sh bo'lsa ham ko'rinadi.
  const byYear = (items ?? []).reduce<Record<string, Issue[]>>((acc, issue) => {
    (acc[issue.date.slice(0, 4)] ||= []).push(issue);
    return acc;
  }, {});
  for (const year of [String(new Date().getFullYear()), '2025']) byYear[year] ||= [];
  const years = Object.keys(byYear).sort((a, b) => (a < b ? 1 : -1));

  useEffect(load, []);

  const handleDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/admin/issues/${toDelete.id}`);
      toast.success("Son o'chirildi");
      setToDelete(null);
      load();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Sonlar arxivi"
        description="Gazetaning barcha sonlarini boshqarish"
        action={<Button icon={Plus} onClick={() => (window.location.href = '/issues/new')}>Yangi son qo&apos;shish</Button>}
      />

      {!items ? (
        <Spinner />
      ) : (
        years.map((year, idx) => (
          <details key={year} className={styles.yearBlock} open={idx === 0}>
            <summary className={styles.yearSummary}>
              <ChevronDown size={18} className={styles.chevron} />
              <h2 className={styles.year}>{year}-yil</h2>
              <span className={styles.count}>{countIssueNumbers(byYear[year])} ta son</span>
            </summary>
        <DataTable
          keyField="id"
          emptyText="Bu yil uchun sonlar hali qo'shilmagan"
          rows={byYear[year]}
          columns={[
            { header: 'Raqam', render: (i) => `№${formatIssueNumber(i)} (${i.id})` },
            { header: 'Sana', render: (i) => i.date },
            { header: 'Sahifa', render: (i) => i.pages },
            { header: 'Hajm', render: (i) => i.fileSize },
            {
              // Eski yozuvlarda `pdfUrl` hech qanday faylga ishora qilmasligi mumkin —
              // bunday sonlar aniq belgilanadi, chunki saytda yuklab olish tugmasi
              // umuman ko'rsatilmaydi va buni bilmasdan sezish qiyin.
              header: 'PDF',
              render: (i) =>
                i.pdfAvailable ? (
                  <a href={resolveBackendUrl(i.pdfUrl)} target="_blank" rel="noreferrer" title="PDF'ni ochish">
                    <Download size={15} />
                  </a>
                ) : (
                  <Badge tone="warning">
                    <AlertTriangle size={11} style={{ marginRight: 4 }} />
                    Yuklanmagan
                  </Badge>
                ),
            },
            {
              header: '',
              width: '90px',
              render: (i) => (
                <div style={{ display: 'flex', gap: 6 }}>
                  <Link href={`/issues/${i.id}`}><Button variant="ghost" size="sm" icon={Pencil}>{''}</Button></Link>
                  <Button variant="ghost" size="sm" icon={Trash2} onClick={() => setToDelete(i)}>{''}</Button>
                </div>
              ),
            },
          ]}
        />
          </details>
        ))
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="Sonni o'chirish"
        description={toDelete ? `№${formatIssueNumber(toDelete)} (${toDelete.id}) o'chirilsinmi?` : ''}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />
    </div>
  );
}
