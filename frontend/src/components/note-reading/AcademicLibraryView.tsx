import React from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { ACADEMIC_BOOKS, AcademicBook, resolveBookUrl } from '../../data/academicCurriculum';
import { FAST_PDF_MAX_PAGES } from './noteReadingConfig';

interface AcademicLibraryViewProps {
  activePdfBook: AcademicBook | null;
  activePdfUseFull: boolean;
  activePdfPage: number | null;
  activePdfUrl: string;
  onSetActivePdfBook: (book: AcademicBook | null) => void;
  onSetActivePdfUseFull: (useFull: boolean) => void;
  onSetActivePdfPage: (page: number | null) => void;
  onOpenBookInReader: (bookId: string, useFull?: boolean, page?: number | null) => void;
}

export const AcademicLibraryView: React.FC<AcademicLibraryViewProps> = ({
  activePdfBook,
  activePdfUseFull,
  activePdfPage,
  activePdfUrl,
  onSetActivePdfBook,
  onSetActivePdfUseFull,
  onSetActivePdfPage,
  onOpenBookInReader,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Embedded Fast PDF Reader when a book is selected */}
      {activePdfBook && (
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: 15.5, color: 'var(--text-h)' }}>
                📖 {activePdfBook.title}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                {activePdfBook.author} · Şu an açık:{' '}
                <strong>
                  {activePdfUseFull || !activePdfBook.fastFilename
                    ? `Tam Kitap (${activePdfBook.fullSizeLabel})`
                    : `Hızlı Başlangıç Sürümü (${activePdfBook.fastSizeLabel})`}
                </strong>
                {activePdfPage !== null && (
                  <span className="chip accent mono" style={{ marginLeft: 8, fontSize: 11 }}>
                    Hedef Sayfa: s. {activePdfPage}
                  </span>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              {activePdfBook.fastFilename && (
                <button
                  className={`btn btn-sm ${!activePdfUseFull ? 'btn-primary' : ''}`}
                  onClick={() => {
                    const fastCap = FAST_PDF_MAX_PAGES[activePdfBook.id];
                    if (activePdfPage !== null && typeof fastCap === 'number' && activePdfPage > fastCap) {
                      onSetActivePdfPage(null);
                    }
                    onSetActivePdfUseFull(false);
                  }}
                >
                  ⚡ Hızlı Sürüm ({activePdfBook.fastSizeLabel})
                </button>
              )}
              {activePdfBook.fastFilename && (
                <button
                  className={`btn btn-sm ${activePdfUseFull ? 'btn-primary' : ''}`}
                  onClick={() => onSetActivePdfUseFull(true)}
                >
                  📚 Tam Kitap ({activePdfBook.fullSizeLabel})
                </button>
              )}
              <a className="btn btn-sm" href={activePdfUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink size={12} /> Yeni Sekme
              </a>
              <a className="btn btn-sm btn-ok" href={resolveBookUrl(activePdfBook.filename)} download>
                <Download size={12} /> İndir (Yerel)
              </a>
              <button
                className="btn btn-sm"
                onClick={() => {
                  onSetActivePdfBook(null);
                  onSetActivePdfPage(null);
                }}
                title="Okuyucuyu Kapat"
              >
                <X size={14} /> Kapat
              </button>
            </div>
          </div>
          <iframe
            key={activePdfUrl}
            src={activePdfUrl}
            title={activePdfBook.title}
            style={{
              width: '100%',
              height: '76vh',
              border: '1px solid var(--border)',
              borderRadius: 10,
              background: 'var(--panel)',
            }}
          />
        </div>
      )}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-h)' }}>
            Akademik Kaynak Kütüphanesi (Sistem İçi Yerel PDF Ders Kitapları)
          </h2>
          <p style={{ color: 'var(--text)', marginTop: 6, fontSize: 13.8, lineHeight: 1.65 }}>
            Tüm PDF kitaplar dış bir siteden değil,{' '}
            <strong>doğrudan bu uygulamanın kendi dosyalarından</strong> (
            <span className="mono">frontend/public/books/</span>) sunulur. 820 sayfalık{' '}
            <strong>Andre Mount</strong> (21.2 MB) ve 88 sayfalık <strong>Beyer Op. 101</strong> (9.8 MB) gibi
            büyük kitapların tarayıcıda saniyeler içinde açılması için
            <strong> 2.9 MB’lık Hızlı Başlangıç (Part I)</strong> sürümleri eklendi. İsterseniz{' '}
            <em>İndir (Yerel)</em> ile bilgisayarınıza kaydedip anında da açabilirsiniz.
          </p>
        </div>

        <div className="grid-2">
          {ACADEMIC_BOOKS.map((book) => (
            <div
              key={book.id}
              style={{
                padding: 18,
                borderRadius: 12,
                border: `1px solid ${activePdfBook?.id === book.id ? 'var(--accent)' : 'var(--border)'}`,
                background: 'var(--panel)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="chip accent">{book.badge}</span>
                  <span className="chip ok mono" style={{ fontSize: 11 }}>
                    {book.fastSizeLabel ? `⚡ Hızlı: ${book.fastSizeLabel}` : `⚡ ${book.fullSizeLabel}`}
                  </span>
                </div>
                <h3 style={{ fontSize: 16.5, fontWeight: 800, color: 'var(--text-h)' }}>{book.title}</h3>
                <div style={{ fontSize: 12.8, fontWeight: 600, color: 'var(--accent)', marginTop: 2 }}>
                  {book.author}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>{book.license}</div>
                <p style={{ fontSize: 13.5, color: 'var(--text)', marginTop: 9, lineHeight: 1.6 }}>
                  {book.description}
                </p>
                {book.fastLabel && (
                  <div style={{ fontSize: 12, color: 'var(--ok)', marginTop: 6, fontWeight: 600 }}>
                    ⚡ Hızlı Sürüm İçeriği: {book.fastLabel}
                  </div>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  borderTop: '1px solid var(--border)',
                  paddingTop: 12,
                }}
              >
                <button className="btn btn-sm btn-primary" onClick={() => onOpenBookInReader(book.id, false)}>
                  <FileText size={13} /> {book.fastFilename ? 'Hızlı Oku (Uygulama İçi)' : 'Uygulama İçi Oku'}
                </button>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <a
                    className="btn btn-sm"
                    href={resolveBookUrl(book.fastFilename ?? book.filename)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink size={12} /> Yeni Sekme
                  </a>
                  <a
                    className="btn btn-sm"
                    href={resolveBookUrl(book.filename)}
                    download
                    title={`Tam kitabı indir (${book.fullSizeLabel})`}
                  >
                    <Download size={12} /> Tam İndir ({book.fullSizeLabel.split('·')[0].trim()})
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
