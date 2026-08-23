'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Upload, Link as LinkIcon, Image as ImageIcon, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { DishItemDTO, DishInputPayload, uploadDishImageAction, createDishAction, updateDishAction } from '@/app/actions/dishes';

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface DishFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (dish: DishItemDTO) => void;
  categories: Category[];
  initialDish?: DishItemDTO | null;
}

const COMMON_TAGS = ['bán_chạy', 'giàu_đạm', 'món_chay', 'ít_calo', 'eat_clean', 'đậm_đà', 'món_nước', 'đồ_uống'];

export function DishFormModal({
  isOpen,
  onClose,
  onSuccess,
  categories,
  initialDish,
}: DishFormModalProps) {
  const isEdit = !!initialDish;
  const [imageMode, setImageMode] = useState<'url' | 'upload'>('url');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState<number | string>('');
  const [description, setDescription] = useState('');
  const [calories, setCalories] = useState<number | string>('');
  const [protein, setProtein] = useState<number | string>('');
  const [carbs, setCarbs] = useState<number | string>('');
  const [fat, setFat] = useState<number | string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState('');

  useEffect(() => {
    if (initialDish) {
      setName(initialDish.name || '');
      setCategoryId(initialDish.categoryId || (categories[0]?.id ?? ''));
      setPrice(initialDish.price || '');
      setDescription(initialDish.description || '');
      setCalories(initialDish.calories || '');
      setProtein(initialDish.protein || '');
      setCarbs(initialDish.carbs || '');
      setFat(initialDish.fat || '');
      setSelectedTags(initialDish.tags || []);
      setImageUrl(initialDish.imageUrl || '');
    } else {
      setName('');
      setCategoryId(categories[0]?.id || '');
      setPrice('');
      setDescription('');
      setCalories('');
      setProtein('');
      setCarbs('');
      setFat('');
      setSelectedTags(['bán_chạy']);
      setImageUrl('');
    }
    setErrorMsg('');
  }, [initialDish, categories, isOpen]);

  if (!isOpen) return null;

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && customTag.trim()) {
      e.preventDefault();
      const cleanTag = customTag.trim().toLowerCase().replace(/\s+/g, '_');
      if (!selectedTags.includes(cleanTag)) {
        setSelectedTags([...selectedTags, cleanTag]);
      }
      setCustomTag('');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('Kích thước tệp quá lớn. Vui lòng chọn ảnh dưới 5MB.');
      return;
    }

    setUploadingImage(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await uploadDishImageAction(formData);
      if (res.success && res.publicUrl) {
        setImageUrl(res.publicUrl);
      } else {
        setErrorMsg(res.error || 'Không thể tải ảnh lên. Vui lòng thử lại.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Lỗi khi tải ảnh.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Vui lòng nhập tên món ăn.');
      return;
    }
    if (!categoryId) {
      setErrorMsg('Vui lòng chọn danh mục cho món ăn.');
      return;
    }
    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      setErrorMsg('Giá bán phải là số hợp lệ lớn hơn 0.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const payload: DishInputPayload = {
      name: name.trim(),
      categoryId,
      price: numPrice,
      description: description.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
      calories: calories !== '' ? Number(calories) : undefined,
      protein: protein !== '' ? Number(protein) : undefined,
      carbs: carbs !== '' ? Number(carbs) : undefined,
      fat: fat !== '' ? Number(fat) : undefined,
      tags: selectedTags,
    };

    try {
      if (isEdit && initialDish) {
        const res = await updateDishAction(initialDish.id, payload);
        if (res.success && res.data) {
          onSuccess(res.data);
          onClose();
        } else {
          setErrorMsg(res.error || 'Không thể cập nhật món ăn.');
        }
      } else {
        const res = await createDishAction(payload);
        if (res.success && res.data) {
          onSuccess(res.data);
          onClose();
        } else {
          setErrorMsg(res.error || 'Không thể thêm món mới.');
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Có lỗi xảy ra khi lưu món ăn.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-outline-variant/30 my-8">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-5 border-b border-outline-variant/15 bg-surface-container-low/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-on-surface">
                {isEdit ? 'Chỉnh sửa thông tin món ăn' : 'Thêm món ăn mới vào thư viện'}
              </h3>
              <p className="text-xs text-on-surface-variant">
                {isEdit ? 'Cập nhật giá, mô tả và thành phần dinh dưỡng' : 'Điền đầy đủ thông tin để thêm món mới vào thực đơn'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-container-high/60 hover:bg-surface-container-high text-outline hover:text-on-surface flex items-center justify-center transition-colors"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[78vh] overflow-y-auto hide-scrollbar">
          {errorMsg && (
            <div className="p-3.5 bg-error-container/20 border border-error-custom/30 text-error-custom text-xs font-semibold rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Row 1: Name & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-on-surface mb-1.5">
                Tên món ăn <span className="text-error-custom">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="VD: Cơm Gà Xối Mỡ, Bento Cá Hồi..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-3.5 py-2.5 text-xs text-on-surface font-medium focus:outline-none focus:border-primary focus:bg-white transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-on-surface mb-1.5">
                Danh mục món <span className="text-error-custom">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-3.5 py-2.5 text-xs text-on-surface font-medium focus:outline-none focus:border-primary focus:bg-white transition-all"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Price & Calories */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-on-surface mb-1.5">
                Giá bán niêm yết (VNĐ) <span className="text-error-custom">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  required
                  min="0"
                  step="1000"
                  placeholder="VD: 55000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-3.5 py-2.5 text-xs text-on-surface font-semibold focus:outline-none focus:border-primary focus:bg-white transition-all pr-10"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-outline">đ</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-on-surface mb-1.5">Lượng Calo ước tính (kcal)</label>
              <input
                type="number"
                min="0"
                placeholder="VD: 450"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl px-3.5 py-2.5 text-xs text-on-surface font-medium focus:outline-none focus:border-primary focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Row 3: Nutrition detail (Protein, Carbs, Fat) */}
          <div className="p-4 bg-surface-container-low/40 rounded-2xl border border-outline-variant/15 space-y-3">
            <span className="text-[11px] font-bold text-on-surface uppercase tracking-wider block">
              Dinh dưỡng chi tiết (Macro)
            </span>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-outline mb-1">Protein (g)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="VD: 35"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  className="w-full bg-white border border-outline-variant/25 rounded-lg px-2.5 py-1.5 text-xs text-on-surface font-medium focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-outline mb-1">Carbs (g)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="VD: 50"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  className="w-full bg-white border border-outline-variant/25 rounded-lg px-2.5 py-1.5 text-xs text-on-surface font-medium focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-outline mb-1">Fat (g)</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="VD: 12"
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                  className="w-full bg-white border border-outline-variant/25 rounded-lg px-2.5 py-1.5 text-xs text-on-surface font-medium focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>

          {/* Row 4: Description */}
          <div>
            <label className="block text-xs font-bold text-on-surface mb-1.5">Mô tả món ăn & nguyên liệu</label>
            <textarea
              rows={2}
              placeholder="VD: Đùi gà xối mỡ màng đùi giòn rụm, ăn kèm cơm hồng ngọc thơm dẻo, dưa leo chua ngọt..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/30 rounded-xl p-3 text-xs text-on-surface font-medium focus:outline-none focus:border-primary focus:bg-white transition-all resize-none"
            />
          </div>

          {/* Row 5: Tags Selector */}
          <div>
            <label className="block text-xs font-bold text-on-surface mb-1.5">Thẻ phân loại (Tags)</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {COMMON_TAGS.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-surface-container-low border-outline-variant/25 text-outline hover:border-primary/40'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              placeholder="Nhập thẻ tùy chỉnh rồi nhấn Enter..."
              value={customTag}
              onChange={(e) => setCustomTag(e.target.value)}
              onKeyDown={handleAddCustomTag}
              className="w-full bg-surface-container-low border border-outline-variant/25 rounded-lg px-3 py-1.5 text-xs text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          {/* Row 6: Image Selection (Dual Tab: URL & Upload) */}
          <div className="p-4 bg-surface-container-low/40 rounded-2xl border border-outline-variant/20 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-on-surface">Hình ảnh món ăn</span>
              <div className="flex bg-surface-container-high/60 p-0.5 rounded-lg text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    imageMode === 'url' ? 'bg-white text-primary shadow-sm' : 'text-outline'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <LinkIcon className="w-3 h-3" /> Đường dẫn URL
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('upload')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    imageMode === 'upload' ? 'bg-white text-primary shadow-sm' : 'text-outline'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    <Upload className="w-3 h-3" /> Tải từ máy tính
                  </span>
                </button>
              </div>
            </div>

            {imageMode === 'url' ? (
              <input
                type="url"
                placeholder="https://example.com/images/dish.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full bg-white border border-outline-variant/30 rounded-xl px-3.5 py-2 text-xs text-on-surface font-medium focus:outline-none focus:border-primary"
              />
            ) : (
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-outline-variant/40 hover:border-primary/50 bg-white rounded-xl p-4 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {uploadingImage ? (
                    <>
                      <Loader2 className="w-5 h-5 text-primary animate-spin" />
                      <span className="text-xs font-semibold text-outline">Đang tải ảnh lên Supabase Storage...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 text-primary" />
                      <span className="text-xs font-bold text-on-surface">Bấm để chọn file ảnh từ thiết bị</span>
                      <span className="text-[10px] text-outline">Hỗ trợ JPG, PNG, WEBP tối đa 5MB</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Live Image Preview */}
            {imageUrl && (
              <div className="flex items-center gap-3 pt-2 border-t border-outline-variant/15">
                <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-outline-variant/30 shrink-0">
                  <img
                    src={imageUrl}
                    alt="Xem trước"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[11px] font-bold text-on-surface block truncate">Ảnh xem trước</span>
                  <span className="text-[10px] text-outline font-mono truncate block">{imageUrl}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="text-xs font-bold text-error-custom hover:underline"
                >
                  Xóa ảnh
                </button>
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/15">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl border border-outline-variant/30 text-xs font-bold text-outline hover:bg-surface-container-low transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingImage}
              className="bg-primary text-white px-7 py-2.5 rounded-xl text-xs font-bold shadow-md shadow-primary/20 hover:brightness-105 active:scale-[0.98] transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang lưu dữ liệu...
                </>
              ) : isEdit ? (
                'Cập nhật món ăn'
              ) : (
                'Lưu vào thư viện'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
