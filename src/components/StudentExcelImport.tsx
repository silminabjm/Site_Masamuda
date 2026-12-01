import React, { useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  FileSpreadsheet,
  Upload,
  Download,
  CheckCircle2,
  AlertCircle,
  X,
  Loader2,
} from 'lucide-react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { StudentRecord } from '../types';

interface ParsedStudentRow {
  rowNumber: number;
  fullName: string;
  nisn: string;
  classLevel: 'VII' | 'VIII' | 'IX' | 'Alumni' | '';
  gender: 'L' | 'P' | '';
  academicYear: string;
  status: 'Aktif' | 'Lulus' | 'Pindah';
  notes: string;
  errors: string[];
  isDuplicateInDb: boolean;
  isDuplicateInFile: boolean;
}

interface StudentExcelImportProps {
  existingStudents: StudentRecord[];
  defaultAcademicYear: string;
  onSuccess: (importedCount: number, skippedCount: number) => void;
}

function normalizeHeaderKey(key: string): string {
  return key
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function pickCell(row: Record<string, unknown>, aliases: string[]): string {
  for (const [rawKey, value] of Object.entries(row)) {
    const norm = normalizeHeaderKey(rawKey);
    if (aliases.includes(norm)) {
      return String(value ?? '').trim();
    }
  }
  return '';
}

function normalizeClassLevel(raw: string): 'VII' | 'VIII' | 'IX' | 'Alumni' | '' {
  const cleaned = raw.toUpperCase().replace(/KELAS/g, '').trim();
  if (!cleaned) return '';
  if (cleaned.startsWith('VII') && !cleaned.startsWith('VIII')) return 'VII';
  if (cleaned.startsWith('VIII')) return 'VIII';
  if (cleaned.startsWith('IX')) return 'IX';
  if (cleaned.startsWith('7')) return 'VII';
  if (cleaned.startsWith('8')) return 'VIII';
  if (cleaned.startsWith('9')) return 'IX';
  if (cleaned.includes('ALUMNI') || cleaned.includes('LULUS')) return 'Alumni';
  return '';
}

function normalizeGender(raw: string): 'L' | 'P' | '' {
  const cleaned = raw.toUpperCase().trim();
  if (!cleaned) return '';
  if (
    cleaned === 'L' ||
    cleaned === 'LK' ||
    cleaned.startsWith('LAKI') ||
    cleaned === 'PUTRA' ||
    cleaned === 'MALE' ||
    cleaned === 'PRIA'
  ) {
    return 'L';
  }
  if (
    cleaned === 'P' ||
    cleaned === 'PR' ||
    cleaned.startsWith('PEREMPUAN') ||
    cleaned === 'PUTRI' ||
    cleaned === 'FEMALE' ||
    cleaned === 'WANITA'
  ) {
    return 'P';
  }
  return '';
}

function normalizeStatus(raw: string): 'Aktif' | 'Lulus' | 'Pindah' {
  const cleaned = raw.toLowerCase().trim();
  if (cleaned.includes('lulus') || cleaned.includes('alumni')) return 'Lulus';
  if (cleaned.includes('pindah') || cleaned.includes('mutasi') || cleaned.includes('keluar')) {
    return 'Pindah';
  }
  return 'Aktif';
}

export const StudentExcelImport: React.FC<StudentExcelImportProps> = ({
  existingStudents,
  defaultAcademicYear,
  onSuccess,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedStudentRow[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [importing, setImporting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const existingNisnSet = useMemo(
    () => new Set(existingStudents.map((s) => s.nisn.trim().toLowerCase())),
    [existingStudents]
  );

  const handleDownloadTemplate = () => {
    const sampleData = [
      {
        'Nama Lengkap': 'Ahmad Fauzan',
        NISN: '0123456789',
        Kelas: 'VII',
        'Jenis Kelamin': 'L',
        'Tahun Pelajaran': defaultAcademicYear,
        Status: 'Aktif',
        Catatan: 'Jalur Reguler',
      },
      {
        'Nama Lengkap': 'Siti Aisyah Rahma',
        NISN: '0123456790',
        Kelas: 'VIII',
        'Jenis Kelamin': 'P',
        'Tahun Pelajaran': defaultAcademicYear,
        Status: 'Aktif',
        Catatan: 'Program Tahfidz / PIP',
      },
    ];

    const guideData = [
      { Kolom: 'Nama Lengkap', Wajib: 'Ya', Ketentuan: 'Minimal 2 karakter, maksimal 150 karakter' },
      { Kolom: 'NISN', Wajib: 'Ya', Ketentuan: '4 sampai 20 digit/karakter (format teks di Excel agar angka 0 di depan tidak hilang)' },
      { Kolom: 'Kelas', Wajib: 'Ya', Ketentuan: 'Isi salah satu: VII, VIII, IX, atau Alumni (angka 7/8/9 otomatis dikonversi)' },
      { Kolom: 'Jenis Kelamin', Wajib: 'Ya', Ketentuan: 'Isi L (Laki-laki) atau P (Perempuan)' },
      { Kolom: 'Tahun Pelajaran', Wajib: 'Opsional', Ketentuan: `Contoh: ${defaultAcademicYear} (jika kosong otomatis memakai TP aktif)` },
      { Kolom: 'Status', Wajib: 'Opsional', Ketentuan: 'Aktif, Lulus, atau Pindah (jika kosong otomatis Aktif)' },
      { Kolom: 'Catatan', Wajib: 'Opsional', Ketentuan: 'Maksimal 400 karakter (misal: PIP/KIP, Prestasi, Jalur Masuk)' },
    ];

    const wb = XLSX.utils.book_new();
    const wsData = XLSX.utils.json_to_sheet(sampleData);
    wsData['!cols'] = [
      { wch: 28 },
      { wch: 16 },
      { wch: 10 },
      { wch: 15 },
      { wch: 18 },
      { wch: 12 },
      { wch: 28 },
    ];

    const wsGuide = XLSX.utils.json_to_sheet(guideData);
    wsGuide['!cols'] = [{ wch: 20 }, { wch: 10 }, { wch: 70 }];

    XLSX.utils.book_append_sheet(wb, wsData, 'Data Siswa');
    XLSX.utils.book_append_sheet(wb, wsGuide, 'Petunjuk');
    XLSX.writeFile(wb, 'Template-Import-Siswa-MASAMUDA-BAJA.xlsx');
  };

  const handleExportExistingExcel = () => {
    const rows = existingStudents.map((s, idx) => ({
      No: idx + 1,
      'Nama Lengkap': s.fullName,
      NISN: s.nisn,
      Kelas: s.classLevel,
      'Jenis Kelamin': s.gender,
      'Tahun Pelajaran': s.academicYear,
      Status: s.status,
      Catatan: s.notes || '',
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = [
      { wch: 6 },
      { wch: 28 },
      { wch: 16 },
      { wch: 10 },
      { wch: 14 },
      { wch: 16 },
      { wch: 12 },
      { wch: 30 },
    ];
    XLSX.utils.book_append_sheet(wb, ws, 'Registri Siswa');
    XLSX.writeFile(
      wb,
      `Data-Siswa-MASAMUDA-BAJA-${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  const processFile = async (file: File) => {
    setParseError(null);
    setParsedRows([]);

    const lowerName = file.name.toLowerCase();
    if (!lowerName.endsWith('.xlsx') && !lowerName.endsWith('.xls') && !lowerName.endsWith('.csv')) {
      setParseError('Format file tidak didukung. Gunakan file Excel (.xlsx, .xls) atau CSV (.csv).');
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        setParseError('File Excel tidak memiliki lembar kerja (sheet) yang dapat dibaca.');
        return;
      }

      const sheet = workbook.Sheets[firstSheetName];
      const rawJson = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: '',
        raw: false,
      });

      if (rawJson.length === 0) {
        setParseError('Lembar kerja kosong. Pastikan baris pertama berisi nama kolom dan baris berikutnya berisi data siswa.');
        return;
      }

      if (rawJson.length > 1000) {
        setParseError('Maksimal 1.000 baris siswa per sekali impor. Silakan bagi file menjadi beberapa bagian.');
        return;
      }

      const seenNisnInFile = new Set<string>();
      const rows: ParsedStudentRow[] = [];

      rawJson.forEach((rawRow, index) => {
        const fullName = pickCell(rawRow, [
          'namalengkap',
          'nama',
          'namasiswa',
          'namapesertadidik',
          'fullname',
          'pesertadidik',
        ]).slice(0, 150);

        const nisn = pickCell(rawRow, ['nisn', 'nonisn', 'nomornisn'])
          .replace(/['"\s]/g, '')
          .slice(0, 20);

        const rawClass = pickCell(rawRow, ['kelas', 'tingkat', 'rombel', 'class', 'classlevel']);
        const classLevel = normalizeClassLevel(rawClass);

        const rawGender = pickCell(rawRow, [
          'jeniskelamin',
          'jk',
          'lp',
          'kelamin',
          'gender',
        ]);
        const gender = normalizeGender(rawGender);

        const academicYear = (
          pickCell(rawRow, ['tahunpelajaran', 'tahunajaran', 'tp', 'ta', 'academicyear']) ||
          defaultAcademicYear
        ).slice(0, 30);

        const rawStatus = pickCell(rawRow, ['status', 'statussiswa']);
        const status = normalizeStatus(rawStatus);

        const notes = pickCell(rawRow, ['catatan', 'keterangan', 'ket', 'notes', 'pipkip']).slice(
          0,
          400
        );

        // Skip completely blank trailing rows
        if (!fullName && !nisn && !rawClass && !rawGender) {
          return;
        }

        const errors: string[] = [];
        if (fullName.length < 2) errors.push('Nama minimal 2 karakter');
        if (nisn.length < 4) errors.push('NISN minimal 4 karakter');
        if (!classLevel) errors.push('Kelas harus VII/VIII/IX/Alumni');
        if (!gender) errors.push('JK harus L atau P');
        if (academicYear.length < 4) errors.push('Tahun Pelajaran tidak valid');

        const nisnKey = nisn.toLowerCase();
        const isDuplicateInDb = Boolean(nisnKey && existingNisnSet.has(nisnKey));
        const isDuplicateInFile = Boolean(nisnKey && seenNisnInFile.has(nisnKey));
        if (nisnKey) seenNisnInFile.add(nisnKey);

        rows.push({
          rowNumber: index + 2,
          fullName,
          nisn,
          classLevel,
          gender,
          academicYear,
          status,
          notes,
          errors,
          isDuplicateInDb,
          isDuplicateInFile,
        });
      });

      if (rows.length === 0) {
        setParseError('Tidak ditemukan baris data siswa yang terisi pada file yang diunggah.');
        return;
      }

      setFileName(file.name);
      setParsedRows(rows);
    } catch (err) {
      setParseError(
        err instanceof Error
          ? `Gagal membaca file Excel: ${err.message}`
          : 'Gagal memproses file Excel. Pastikan format file valid.'
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const summary = useMemo(() => {
    let validCount = 0;
    let invalidCount = 0;
    let duplicateCount = 0;

    for (const row of parsedRows) {
      if (row.errors.length > 0) {
        invalidCount++;
      } else if (row.isDuplicateInDb || row.isDuplicateInFile) {
        duplicateCount++;
        if (!skipDuplicates && !row.isDuplicateInFile) {
          validCount++;
        }
      } else {
        validCount++;
      }
    }

    return { total: parsedRows.length, validCount, invalidCount, duplicateCount };
  }, [parsedRows, skipDuplicates]);

  const rowsToImport = useMemo(
    () =>
      parsedRows.filter((row) => {
        if (row.errors.length > 0) return false;
        if (row.isDuplicateInFile) return false;
        if (skipDuplicates && row.isDuplicateInDb) return false;
        return true;
      }),
    [parsedRows, skipDuplicates]
  );

  const handleCommitImport = async () => {
    if (rowsToImport.length === 0 || importing) return;
    setImporting(true);
    const baseTs = Date.now();
    const CHUNK_SIZE = 400;

    try {
      for (let start = 0; start < rowsToImport.length; start += CHUNK_SIZE) {
        const chunk = rowsToImport.slice(start, start + CHUNK_SIZE);
        const batch = writeBatch(db);

        chunk.forEach((row, idx) => {
          const docId = `siswa-${baseTs}-${start + idx}`;
          batch.set(doc(db, 'students', docId), {
            fullName: row.fullName.trim().slice(0, 150),
            nisn: row.nisn.trim().slice(0, 20),
            classLevel: row.classLevel,
            gender: row.gender,
            academicYear: row.academicYear.trim().slice(0, 30),
            status: row.status,
            notes: row.notes.trim().slice(0, 400),
            createdAt: serverTimestamp(),
          });
        });

        await batch.commit();
      }

      const skipped = parsedRows.length - rowsToImport.length;
      const importedCount = rowsToImport.length;
      setParsedRows([]);
      setFileName(null);
      setParseError(null);
      onSuccess(importedCount, skipped);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'students/bulk-import');
    } finally {
      setImporting(false);
    }
  };

  const handleReset = () => {
    setParsedRows([]);
    setFileName(null);
    setParseError(null);
  };

  return (
    <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-[#EDF4FC] dark:bg-blue-950/60 text-[#0B4F9E] dark:text-blue-400 shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Impor Kolektif Data Siswa via Excel (.xlsx / .xls / .csv)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Unduh template resmi, isi daftar siswa di Excel, lalu unggah untuk validasi otomatis dan simpan massal ke Firestore.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 bg-[#EDF4FC] dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Unduh Template Excel</span>
          </button>
          {existingStudents.length > 0 && (
            <button
              type="button"
              onClick={handleExportExistingExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-[#157347] hover:text-[#157347] dark:hover:text-emerald-400 rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor Excel ({existingStudents.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`cursor-pointer border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
          dragActive
            ? 'border-[#0B4F9E] bg-[#EDF4FC]/70 dark:bg-blue-950/30'
            : 'border-slate-300 dark:border-slate-700 hover:border-[#0B4F9E] dark:hover:border-blue-500 bg-slate-50/60 dark:bg-slate-950/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          className="hidden"
        />
        <Upload className="w-6 h-6 mx-auto text-[#0B4F9E] dark:text-blue-400 mb-2" />
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {fileName
            ? `File terpilih: ${fileName} (klik untuk mengganti file)`
            : 'Klik untuk memilih file Excel atau seret file ke sini'}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Kolom yang dikenali otomatis: <span className="font-mono">Nama Lengkap</span>,{' '}
          <span className="font-mono">NISN</span>, <span className="font-mono">Kelas</span>,{' '}
          <span className="font-mono">Jenis Kelamin</span>, <span className="font-mono">Tahun Pelajaran</span>,{' '}
          <span className="font-mono">Status</span>, <span className="font-mono">Catatan</span>.
        </p>
      </div>

      {parseError && (
        <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{parseError}</span>
        </div>
      )}

      {/* Preview & Validation */}
      {parsedRows.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Total Baris</p>
              <p className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {summary.total}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60">
              <p className="text-[11px] uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Siap Impor
              </p>
              <p className="font-mono text-lg font-bold text-[#157347] dark:text-emerald-400 tabular-nums">
                {rowsToImport.length}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60">
              <p className="text-[11px] uppercase tracking-wider text-amber-700 dark:text-amber-400">
                Duplikat NISN
              </p>
              <p className="font-mono text-lg font-bold text-[#C69214] dark:text-amber-400 tabular-nums">
                {summary.duplicateCount}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-red-50/70 dark:bg-red-950/30 border border-red-200 dark:border-red-900/60">
              <p className="text-[11px] uppercase tracking-wider text-red-700 dark:text-red-400">
                Perlu Perbaikan
              </p>
              <p className="font-mono text-lg font-bold text-red-600 dark:text-red-400 tabular-nums">
                {summary.invalidCount}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={skipDuplicates}
                onChange={(e) => setSkipDuplicates(e.target.checked)}
                className="rounded border-slate-300 text-[#0B4F9E] focus:ring-[#0B4F9E]"
              />
              <span>Otomatis lewati siswa yang NISN-nya sudah terdaftar di database</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={importing}
                onClick={handleReset}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-3.5 h-3.5" />
                <span>Batal</span>
              </button>
              <button
                type="button"
                disabled={importing || rowsToImport.length === 0}
                onClick={() => void handleCommitImport()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#157347] hover:bg-[#115c39] disabled:opacity-50 rounded-lg transition-colors"
              >
                {importing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Mengimpor Data...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Impor {rowsToImport.length} Siswa ke Firestore</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Preview Table */}
          <div className="max-h-72 overflow-auto border border-slate-200 dark:border-slate-800 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase text-slate-500">
                <tr>
                  <th className="py-2.5 px-3">Baris</th>
                  <th className="py-2.5 px-3">Nama Lengkap</th>
                  <th className="py-2.5 px-3">NISN</th>
                  <th className="py-2.5 px-3">Kelas</th>
                  <th className="py-2.5 px-3">L/P</th>
                  <th className="py-2.5 px-3">TP</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Validasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {parsedRows.map((row) => {
                  const hasError = row.errors.length > 0;
                  const isDupSkipped =
                    !hasError && (row.isDuplicateInFile || (skipDuplicates && row.isDuplicateInDb));
                  return (
                    <tr
                      key={`${row.rowNumber}-${row.nisn}`}
                      className={
                        hasError
                          ? 'bg-red-50/40 dark:bg-red-950/20'
                          : isDupSkipped
                          ? 'bg-amber-50/40 dark:bg-amber-950/20'
                          : ''
                      }
                    >
                      <td className="py-2 px-3 font-mono text-slate-500">{row.rowNumber}</td>
                      <td className="py-2 px-3 font-medium text-slate-900 dark:text-white">
                        {row.fullName || '—'}
                      </td>
                      <td className="py-2 px-3 font-mono">{row.nisn || '—'}</td>
                      <td className="py-2 px-3">{row.classLevel || '—'}</td>
                      <td className="py-2 px-3 font-mono">{row.gender || '—'}</td>
                      <td className="py-2 px-3 font-mono">{row.academicYear || '—'}</td>
                      <td className="py-2 px-3">{row.status}</td>
                      <td className="py-2 px-3">
                        {hasError ? (
                          <span className="text-red-600 dark:text-red-400 font-medium">
                            {row.errors.join(', ')}
                          </span>
                        ) : row.isDuplicateInFile ? (
                          <span className="text-amber-700 dark:text-amber-400 font-medium">
                            Duplikat di file (dilewati)
                          </span>
                        ) : row.isDuplicateInDb ? (
                          <span className="text-amber-700 dark:text-amber-400 font-medium">
                            {skipDuplicates ? 'Sudah ada di DB (dilewati)' : 'Sudah ada di DB (tetap impor)'}
                          </span>
                        ) : (
                          <span className="text-[#157347] dark:text-emerald-400 font-medium">
                            Valid · Siap impor
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
