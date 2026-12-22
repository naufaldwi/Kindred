import { useEffect, useState } from 'react';
import { Heart, Plus, Trash2, X } from 'lucide-react';
import type { MemoryItem, MemoryTag } from '../types';
import type { TranslationDict } from '../i18n/translations';
import { EDITORIAL_IMAGES } from '../data/seed';
import { formatShortDate, todayIso } from '../utils/rules';

interface MemoriesViewProps {
  memories: MemoryItem[];
  t: TranslationDict;
  onAddMemory: (item: Omit<MemoryItem, 'id'>) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteMemory: (id: string) => void;
}

async function compressFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 540;
        const scale = Math.min(1, maxW / img.width);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.65));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export function MemoriesView({ memories, t, onAddMemory, onToggleFavorite, onDeleteMemory }: MemoriesViewProps) {
  const [filter, setFilter] = useState<'all' | 'favorites' | MemoryTag>('all');
  const [lightbox, setLightbox] = useState<MemoryItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState(() => todayIso());
  const [location, setLocation] = useState('');
  const [tag, setTag] = useState<MemoryTag>('date');
  const [imageUrl, setImageUrl] = useState<string>(EDITORIAL_IMAGES.cafe);
  const [formError, setFormError] = useState<string | null>(null);

  const filterOptions: ReadonlyArray<{ id: 'all' | 'favorites' | MemoryTag; label: string }> = [
    { id: 'all', label: t.allFilter },
    { id: 'favorites', label: t.filterFavorites },
    { id: 'date', label: t.tagDate },
    { id: 'travel', label: t.tagTravel },
    { id: 'everyday', label: t.tagEveryday },
    { id: 'photobox', label: t.tagPhotobox },
    { id: 'milestone', label: t.tagMilestone },
  ];

  const tagLabel = (memTag: MemoryTag): string => {
    switch (memTag) {
      case 'date': return t.tagDate;
      case 'travel': return t.tagTravel;
      case 'everyday': return t.tagEveryday;
      case 'photobox': return t.tagPhotobox;
      case 'milestone': return t.tagMilestone;
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
        setShowAdd(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visible = memories.filter((m) => {
    if (filter === 'all') return true;
    if (filter === 'favorites') return m.favorite;
    return m.tag === filter;
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressFileToDataUrl(file);
      if (compressed.length > 155000) {
        setFormError(t.errMemTooBig);
        return;
      }
      setImageUrl(compressed);
      setFormError(null);
    } catch {
      setFormError(t.errMemInvalid);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError(t.errMemTitle);
      return;
    }
    if (!imageUrl.trim()) {
      setFormError(t.errMemImage);
      return;
    }
    setFormError(null);
    onAddMemory({
      title: title.trim().slice(0, 100),
      caption: caption.trim().slice(0, 280),
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : todayIso(),
      location: location.trim().slice(0, 80),
      tag,
      imageUrl,
      favorite: false,
      isPhotobox: tag === 'photobox',
    });
    setTitle('');
    setCaption('');
    setLocation('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-8 animate-settle">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1c1c1a]">
            {t.memoriesTitle}
          </h1>
          <p className="mt-1.5 text-sm text-[#5c5b57]">
            {t.memoriesSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          {t.addMemory}
        </button>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {filterOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              filter === opt.id ? 'bg-[#1c1c1a] text-white' : 'bg-[#eae9e3] text-[#5c5b57] hover:text-[#1c1c1a]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-[#e4e3dd] rounded-2xl p-12 text-center space-y-2">
          <p className="font-display text-xl text-[#1c1c1a]">{t.noMemoriesYet}</p>
          <p className="text-sm text-[#5c5b57]">{t.noMemoriesSub}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((mem) => (
            <article
              key={mem.id}
              className="bg-white border border-[#e4e3dd] rounded-2xl p-3.5 pb-5 flex flex-col gap-3.5 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <button
                type="button"
                onClick={() => setLightbox(mem)}
                className="block w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#eae9e3] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#be123c]"
              >
                <img
                  src={mem.imageUrl}
                  alt={mem.title}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full ${mem.isPhotobox ? 'object-contain bg-[#f7f7f5]' : 'object-cover scale-[1.04]'}`}
                />
              </button>

              <div className="px-1 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-[#5c5b57]">
                    {formatShortDate(mem.date)}
                    {mem.location && (
                      <>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{mem.location}</span>
                      </>
                    )}
                    <span aria-hidden="true" className="mx-1.5">·</span>
                    <span>{tagLabel(mem.tag)}</span>
                  </div>
                  <h2 className="font-display text-xl font-medium text-[#1c1c1a] leading-snug">
                    {mem.title}
                  </h2>
                  {mem.caption && <p className="text-sm text-[#5c5b57] leading-relaxed">{mem.caption}</p>}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#e4e3dd]">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(mem.id)}
                    aria-label={`${mem.favorite ? t.favorited : t.favorite} ${mem.title}`}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                      mem.favorite ? 'text-[#be123c]' : 'text-[#5c5b57] hover:text-[#1c1c1a]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${mem.favorite ? 'fill-[#be123c]' : ''}`} />
                    {mem.favorite ? t.favorited : t.favorite}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMemory(mem.id)}
                    aria-label={`Delete ${mem.title}`}
                    className="p-1.5 text-[#5c5b57] hover:text-[#be123c] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-white rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 animate-settle"
          >
            <div className="md:col-span-8 bg-[#141413] flex items-center justify-center max-h-[75vh]">
              <img
                src={lightbox.imageUrl}
                alt={lightbox.title}
                referrerPolicy="no-referrer"
                className="w-full h-full max-h-[75vh] object-contain"
              />
            </div>
            <div className="md:col-span-4 p-6 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs text-[#5c5b57]">
                    {formatShortDate(lightbox.date)} · {tagLabel(lightbox.tag)}
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightbox(null)}
                    aria-label="Close"
                    className="p-1.5 rounded-lg text-[#5c5b57] hover:text-[#1c1c1a] hover:bg-[#f7f7f5] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#1c1c1a]">{lightbox.title}</h2>
                {lightbox.location && <p className="text-xs text-[#5c5b57]">{lightbox.location}</p>}
                {lightbox.caption && <p className="text-sm text-[#5c5b57] leading-relaxed">{lightbox.caption}</p>}
              </div>

              <button
                type="button"
                onClick={() => {
                  onToggleFavorite(lightbox.id);
                  setLightbox({ ...lightbox, favorite: !lightbox.favorite });
                }}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg cursor-pointer ${
                  lightbox.favorite ? 'bg-[#fff1f2] text-[#be123c]' : 'bg-[#1c1c1a] text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${lightbox.favorite ? 'fill-[#be123c]' : ''}`} />
                {lightbox.favorite ? t.favorited : t.saveAsFavorite}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Memory Modal */}
      {showAdd && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-memory-title"
          onClick={() => setShowAdd(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-[#e4e3dd] rounded-2xl p-6 md:p-7 space-y-4 animate-settle"
          >
            <div className="flex items-center justify-between">
              <h2 id="add-memory-title" className="font-display text-2xl font-semibold text-[#1c1c1a]">
                {t.addMemoryHeading}
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                aria-label="Close"
                className="p-1.5 text-[#5c5b57] hover:text-[#1c1c1a] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block space-y-1">
                <span className="text-xs text-[#5c5b57]">{t.uploadPhotoLabel}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="block w-full text-xs text-[#5c5b57] file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:bg-[#f7f7f5] file:text-[#1c1c1a] file:font-medium"
                />
              </label>
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] text-[#5c5b57]">{t.orPickSample}</span>
                {Object.entries(EDITORIAL_IMAGES).map(([key, url]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setImageUrl(url)}
                    className={`w-10 h-8 rounded overflow-hidden border cursor-pointer ${
                      imageUrl === url ? 'border-[#be123c] ring-1 ring-[#be123c]' : 'border-[#e4e3dd]'
                    }`}
                    aria-label={key}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldTitle}</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                placeholder={t.memTitlePh}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs text-[#5c5b57]">{t.fieldDate}</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg tabular-nums"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-[#5c5b57]">{t.fieldTag}</span>
                <select
                  value={tag}
                  onChange={(e) => setTag(e.target.value as MemoryTag)}
                  className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
                >
                  <option value="date">{t.tagDate}</option>
                  <option value="travel">{t.tagTravel}</option>
                  <option value="everyday">{t.tagEveryday}</option>
                  <option value="milestone">{t.tagMilestone}</option>
                  <option value="photobox">{t.tagPhotobox}</option>
                </select>
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldLocation}</span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={80}
                placeholder={t.memLocPh}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-[#5c5b57]">{t.fieldCaption}</span>
              <textarea
                rows={2}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={280}
                placeholder={t.memCaptionPh}
                className="w-full px-3 py-2 text-sm bg-[#f7f7f5] border border-[#e4e3dd] rounded-lg resize-none"
              />
            </label>
            {formError && <p className="text-xs text-[#be123c]">{formError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 text-sm font-medium text-white bg-[#be123c] rounded-lg hover:bg-[#9f1239] cursor-pointer"
            >
              {t.saveMemoryBtn}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
