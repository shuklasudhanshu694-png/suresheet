import { AlertTriangle, FileSpreadsheet, Upload } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { LIMITS, SUPPORTED_EXTENSIONS } from '@app/config';
import { WizardLayout } from '@app/layouts/WizardLayout';
import { useWorker } from '@app/providers/WorkerProvider';
import { useToast } from '@app/providers/ToastProvider';
import { ERROR_MESSAGES, type ErrorCode } from '@lib/errors';
import { formatBytes } from '@lib/limits';
import { useSessionStore } from '@store/sessionStore';
import { FileSizeGuard } from '@ui/components/domain/FileSizeGuard';
import { Button } from '@ui/components/primitives/Button';
import { Progress } from '@ui/components/primitives/Progress';

import { PrivacyNotice } from './PrivacyNotice';

export function UploadScreen(): JSX.Element {
  const navigate = useNavigate();
  const { api, ready, error: workerError } = useWorker();
  const toast = useToast();
  const setFile = useSessionStore((s) => s.setFile);

  const inputRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const acceptExtensions = SUPPORTED_EXTENSIONS.join(',');

  const pickFile = useCallback((file: File | null) => {
    if (!file) return;
    setSelected(file);
    setErrorMessage(null);
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      pickFile(e.target.files?.[0] ?? null);
    },
    [pickFile],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files?.[0] ?? null;
      pickFile(file);
    },
    [pickFile],
  );

  const handleParse = useCallback(async () => {
    if (!selected || !api) return;
    setErrorMessage(null);

    if (selected.size > LIMITS.fileSizeBytes) {
      setErrorMessage(ERROR_MESSAGES.FILE_TOO_LARGE);
      return;
    }

    setParsing(true);
    setProgress(20);
    try {
      const buffer = await selected.arrayBuffer();
      setProgress(40);

      const result = await api.readWorkbook({ fileName: selected.name, buffer });
      setProgress(100);

      setFile(
        {
          fileName: result.workbook.fileName,
          fileSize: result.workbook.fileSize,
          fileHash: result.workbook.fileHash,
          fileType: result.workbook.fileType,
        },
        result.workbook,
      );
      toast.success('File loaded', `${result.workbook.sheetCount} sheet(s) ready`);
      navigate('/structure');
    } catch (err) {
      const code = (err as { code?: ErrorCode }).code ?? 'UNKNOWN';
      const message = ERROR_MESSAGES[code] ?? ERROR_MESSAGES.UNKNOWN;
      setErrorMessage(message);
      toast.error('Could not read the file', message);
    } finally {
      setParsing(false);
    }
  }, [api, navigate, selected, setFile, toast]);

  if (!ready) {
    return (
      <WizardLayout step="upload" title="Upload a file">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          {workerError ? (
            <>
              <AlertTriangle className="h-4 w-4 text-destructive" aria-hidden="true" />
              <span>Processing engine failed to start: {workerError}</span>
            </>
          ) : (
            <>
              <span className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <span>Starting the processing engine…</span>
            </>
          )}
        </div>
      </WizardLayout>
    );
  }

  return (
    <WizardLayout
      step="upload"
      title="Upload a file"
      description="Excel (.xlsx, .xls) or CSV. Up to 50 MB."
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/')}>
            Back
          </Button>
          <Button onClick={() => void handleParse()} disabled={!selected || parsing}>
            {parsing ? 'Reading…' : 'Continue'}
          </Button>
        </>
      }
    >
      <div
        role="button"
        tabIndex={0}
        aria-label="Choose a file"
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={[
          'flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-200',
          dragActive
            ? 'border-primary bg-primary/5 shadow-card-hover'
            : 'border-border bg-card/50 hover:border-primary/60 hover:bg-card',
        ].join(' ')}
      >
        <div
          className={[
            'flex h-16 w-16 items-center justify-center rounded-2xl transition-transform',
            dragActive ? 'scale-110 bg-primary text-primary-foreground' : 'bg-primary/10 text-primary',
          ].join(' ')}
        >
          <Upload className="h-7 w-7" aria-hidden="true" />
        </div>
        <div>
          <p className="text-base font-semibold">
            {dragActive ? 'Drop to upload' : 'Drop a file here or click to choose'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            .xlsx, .xls, .csv — max 50 MB
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={acceptExtensions}
          onChange={handleFileChange}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {selected ? (
        <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-card p-4 shadow-card">
          <FileSpreadsheet className="h-5 w-5 text-primary" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-sm font-medium">{selected.name}</p>
            <p className="text-xs text-muted-foreground">{formatBytes(selected.size)}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSelected(null);
              if (inputRef.current) inputRef.current.value = '';
            }}
          >
            Remove
          </Button>
        </div>
      ) : null}

      {selected ? (
        <FileSizeGuard
          fileSize={selected.size}
          maxBytes={LIMITS.fileSizeBytes}
          warnBytes={LIMITS.fileSizeWarnBytes}
        />
      ) : null}

      {parsing ? <Progress value={progress} aria-label="Reading file" /> : null}

      {errorMessage ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" aria-hidden="true" />
          <p>{errorMessage}</p>
        </div>
      ) : null}

      <PrivacyNotice />
    </WizardLayout>
  );
}
