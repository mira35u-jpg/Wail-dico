import {
  BarChart3,
  CheckCircle2,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  KeyRound,
  LayoutGrid,
  Lock,
  LogOut,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  getCategoryDefaultLabel,
  type SiteOverrides,
  useSiteData,
} from '../context/SiteDataContext';
import type {
  PortfolioCategory,
  RawPortfolioRecord,
} from '../data/portfolioData';
import type { Language } from '../i18n/translations';
import type { PageId } from '../navigation';
import {
  type AnalyticsSummary,
  VisitorAnalyticsPanel,
} from './VisitorAnalyticsPanel';

interface AdminPageProps {
  onNavigate: (page: PageId) => void;
  lang: Language;
}

type AdminTab = 'analytics' | 'portfolio' | 'contact' | 'branding' | 'security';
type ShapeStyle = 'arch' | 'custom-bottle' | 'classic' | 'stepped';

interface AdminStatusResponse {
  envPasswordActive: boolean;
  setupRequired: boolean;
}

const CATEGORIES: { key: PortfolioCategory; labelAr: string; labelFr: string; labelEn: string }[] = [
  { key: 'food', labelAr: 'مواد غذائية وحلويات', labelFr: 'Alimentation & Confiserie', labelEn: 'Food & Confectionery' },
  { key: 'perfumes', labelAr: 'عطور ومنظفات وعناية', labelFr: 'Parfums, Détergents & Soin', labelEn: 'Perfumes & Care' },
  { key: 'pharma', labelAr: 'صيدليات وشبه صيدلية', labelFr: 'Pharmacie & Parapharmacie', labelEn: 'Pharmacy' },
  { key: 'automotive', labelAr: 'السيارات، البخاخات والزيوت', labelFr: 'Auto, Sprays & Lubrifiants', labelEn: 'Automotive & Sprays' },
  { key: 'facades', labelAr: 'واجهات المحلات، المدارس والجداريات 3D', labelFr: 'Magasins, Façades & Mural 3D', labelEn: 'Storefronts & 3D Murals' },
  { key: 'exhibitions', labelAr: 'المعارض والفعاليات', labelFr: 'Stands, Foires & Événements', labelEn: 'Exhibitions & Events' },
];

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function normalizeWhatsappRaw(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length >= 9) {
    return `213${digits.slice(1)}`;
  }
  return digits;
}

function normalizePhoneHref(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length >= 9) {
    return `tel:+213${digits.slice(1)}`;
  }
  if (digits.startsWith('213')) {
    return `tel:+${digits}`;
  }
  return digits ? `tel:+${digits}` : '';
}

export function AdminPage({ onNavigate, lang }: AdminPageProps) {
  const {
    overrides,
    contactInfo,
    adminToken,
    adminEmail: activeAdminEmail,
    setAdminSession,
    clearAdminSession,
    applyOverrides,
    getLocationLabel,
    getRawPortfolioRecords,
    getRawPortfolioVideos,
  } = useSiteData();

  const isAr = lang === 'ar';
  const [statusInfo, setStatusInfo] = useState<AdminStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('portfolio');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Portfolio state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState<'all' | PortfolioCategory>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState<RawPortfolioRecord | null>(null);

  // Portfolio modal/form fields
  const [formBrand, setFormBrand] = useState('WAIL DICO');
  const [formCategory, setFormCategory] = useState<PortfolioCategory>('facades');
  const [formTitleAr, setFormTitleAr] = useState('');
  const [formTitleFr, setFormTitleFr] = useState('');
  const [formTitleEn, setFormTitleEn] = useState('');
  const [formSummary, setFormSummary] = useState('');
  const [formDimensions, setFormDimensions] = useState('60 × 40 × 180 cm');
  const [formMaterial, setFormMaterial] = useState('ألواح الفوركس (Forex PVC) + طباعة UV');
  const [formShelves, setFormShelves] = useState(4);
  const [formLoadKg, setFormLoadKg] = useState(55);
  const [formShape, setFormShape] = useState<ShapeStyle>('classic');
  const [formImageSrc, setFormImageSrc] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingItem, setSavingItem] = useState(false);

  // Contact & Accounts form fields
  const [cBrandName, setCBrandName] = useState(contactInfo.brandName);
  const [cWhatsappDisplay, setCWhatsappDisplay] = useState(contactInfo.whatsappDisplay);
  const [cWhatsappRaw, setCWhatsappRaw] = useState(contactInfo.whatsappRaw);
  const [cPhoneDisplay, setCPhoneDisplay] = useState(contactInfo.phoneDisplay);
  const [cPhoneHref, setCPhoneHref] = useState(contactInfo.phoneHref);
  const [cFacebookUrl, setCFacebookUrl] = useState(contactInfo.facebookUrl);
  const [cInstagramUrl, setCInstagramUrl] = useState(contactInfo.instagramUrl);
  const [cInstagramHandle, setCInstagramHandle] = useState(contactInfo.instagramHandle);
  const [cTiktokUrl, setCTiktokUrl] = useState(contactInfo.tiktokUrl);
  const [cTiktokHandle, setCTiktokHandle] = useState(contactInfo.tiktokHandle);
  const [cMapsUrl, setCMapsUrl] = useState(contactInfo.mapsUrl);
  const [cLat, setCLat] = useState(String(contactInfo.locationCoords.lat));
  const [cLng, setCLng] = useState(String(contactInfo.locationCoords.lng));
  const [cLocAr, setCLocAr] = useState(getLocationLabel('ar'));
  const [cLocFr, setCLocFr] = useState(getLocationLabel('fr'));
  const [cLocEn, setCLocEn] = useState(getLocationLabel('en'));
  const [cHoursAr, setCHoursAr] = useState(overrides.hoursBody.ar || '');
  const [cHoursFr, setCHoursFr] = useState(overrides.hoursBody.fr || '');
  const [cHoursEn, setCHoursEn] = useState(overrides.hoursBody.en || '');
  const [savingContact, setSavingContact] = useState(false);

  // Branding & Hero & Video fields
  const [bLogoSrc, setBLogoSrc] = useState(contactInfo.logoSrc);
  const [bHeroSrc, setBHeroSrc] = useState(contactInfo.heroSrc);
  const [hTitleAr, setHTitleAr] = useState(overrides.hero.ar?.title || '');
  const [hSubtitleAr, setHSubtitleAr] = useState(overrides.hero.ar?.subtitle || '');
  const [hTitleFr, setHTitleFr] = useState(overrides.hero.fr?.title || '');
  const [hSubtitleFr, setHSubtitleFr] = useState(overrides.hero.fr?.subtitle || '');
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoPoster, setNewVideoPoster] = useState('');
  const [newVideoSummary, setNewVideoSummary] = useState('');

  // Security tab fields
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');

  // Analytics state
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  const fetchAnalytics = useCallback(async () => {
    if (!adminToken) return;
    setAnalyticsLoading(true);
    try {
      const res = await fetch('/api/admin/analytics', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as AnalyticsSummary;
        setAnalytics(data);
      }
    } catch {
      // Ignore transient analytics fetch error
    } finally {
      setAnalyticsLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    if (adminToken) {
      void fetchAnalytics();
    } else {
      setAnalytics(null);
    }
  }, [adminToken, fetchAnalytics]);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('status failed'))))
      .then((data: AdminStatusResponse) => {
        if (active) setStatusInfo(data);
      })
      .catch(() => {
        // Ignore status check error cleanly
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setCBrandName(contactInfo.brandName);
    setCWhatsappDisplay(contactInfo.whatsappDisplay);
    setCWhatsappRaw(contactInfo.whatsappRaw);
    setCPhoneDisplay(contactInfo.phoneDisplay);
    setCPhoneHref(contactInfo.phoneHref);
    setCFacebookUrl(contactInfo.facebookUrl);
    setCInstagramUrl(contactInfo.instagramUrl);
    setCInstagramHandle(contactInfo.instagramHandle);
    setCTiktokUrl(contactInfo.tiktokUrl);
    setCTiktokHandle(contactInfo.tiktokHandle);
    setCMapsUrl(contactInfo.mapsUrl);
    setCLat(String(contactInfo.locationCoords.lat));
    setCLng(String(contactInfo.locationCoords.lng));
    setCLocAr(getLocationLabel('ar'));
    setCLocFr(getLocationLabel('fr'));
    setCLocEn(getLocationLabel('en'));
    setCHoursAr(overrides.hoursBody.ar || '');
    setCHoursFr(overrides.hoursBody.fr || '');
    setCHoursEn(overrides.hoursBody.en || '');
    setBLogoSrc(contactInfo.logoSrc);
    setBHeroSrc(contactInfo.heroSrc);
    setHTitleAr(overrides.hero.ar?.title || '');
    setHSubtitleAr(overrides.hero.ar?.subtitle || '');
    setHTitleFr(overrides.hero.fr?.title || '');
    setHSubtitleFr(overrides.hero.fr?.subtitle || '');
  }, [contactInfo, getLocationLabel, overrides]);

  const { active: rawActiveItems, deleted: rawDeletedItems } = useMemo(
    () => getRawPortfolioRecords(),
    [getRawPortfolioRecords],
  );

  const { active: rawActiveVideos } = useMemo(
    () => getRawPortfolioVideos(),
    [getRawPortfolioVideos],
  );

  const filteredPortfolio = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rawActiveItems.filter((item) => {
      if (filterCat !== 'all' && item.category !== filterCat) return false;
      if (!q) return true;
      return (
        item.brandLabel.toLowerCase().includes(q) ||
        item.locales.ar.title.toLowerCase().includes(q) ||
        item.locales.fr.title.toLowerCase().includes(q) ||
        item.locales.en.title.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [rawActiveItems, filterCat, searchQuery]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = statusInfo?.setupRequired
        ? '/api/admin/setup'
        : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        email?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        const rawErr = data.error || '';
        const localizedErr = isAr
          ? rawErr === 'Invalid email or password.' || rawErr === 'Invalid admin email address.'
            ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
            : rawErr.includes('between 6 and 128')
              ? 'كلمة المرور يجب أن تكون بين 6 و 128 حرفاً.'
              : rawErr.includes('not been claimed')
                ? 'لم يتم تفعيل كلمة مرور الإدارة بعد. أعد تحميل الصفحة للتفعيل.'
                : rawErr.includes('Too many')
                  ? 'محاولات كثيرة جداً، يرجى الانتظار دقيقة واحدة.'
                  : rawErr || 'بيانات الدخول غير صحيحة.'
          : rawErr || 'Identifiants administrateur invalides.';
        setAuthError(localizedErr);
        return;
      }
      setAdminSession(data.token, data.email || emailInput.trim());
      setPasswordInput('');
      setStatusInfo((prev) =>
        prev ? { ...prev, setupRequired: false } : prev,
      );
    } catch {
      setAuthError(
        isAr
          ? 'تعذر الاتصال بالخادم.'
          : 'Erreur de connexion au serveur.',
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const uploadFileToServer = async (file: File): Promise<string | null> => {
    if (!adminToken) return null;
    if (file.size > 5.5 * 1024 * 1024) {
      showToast(
        'error',
        isAr
          ? 'حجم الصورة كبير جداً (الحد الأقصى 5.5 ميجابايت).'
          : 'Image trop volumineuse (max 5.5 Mo).',
      );
      return null;
    }
    const dataUrl = await fileToDataUrl(file);
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ dataUrl }),
    });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      showToast('error', data.error || 'Upload failed');
      return null;
    }
    return data.url;
  };

  const handleItemImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await uploadFileToServer(file);
      if (url) {
        setFormImageSrc(url);
        showToast(
          'success',
          isAr ? 'تم رفع الصورة بنجاح' : 'Image téléchargée avec succès',
        );
      }
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const openAddModal = () => {
    setEditingRecord(null);
    setFormBrand('WAIL DICO');
    setFormCategory('facades');
    setFormTitleAr('');
    setFormTitleFr('');
    setFormTitleEn('');
    setFormSummary('');
    setFormDimensions('60 × 40 × 180 cm');
    setFormMaterial('ألواح الفوركس (Forex PVC) + طباعة UV');
    setFormShelves(4);
    setFormLoadKg(55);
    setFormShape('classic');
    setFormImageSrc('');
    setShowAddForm(true);
  };

  const openEditModal = (record: RawPortfolioRecord) => {
    setEditingRecord(record);
    setFormBrand(record.brandLabel);
    setFormCategory(record.category);
    setFormTitleAr(record.locales.ar.title);
    setFormTitleFr(record.locales.fr.title);
    setFormTitleEn(record.locales.en.title);
    setFormSummary(record.locales[lang].summary);
    setFormDimensions(record.locales[lang].dimensions);
    setFormMaterial(record.locales[lang].material);
    setFormShelves(record.shelvesCount);
    setFormLoadKg(record.maxLoadKg);
    setFormShape(record.shapeStyle);
    setFormImageSrc(record.imageSrc);
    setShowAddForm(true);
  };

  const handleSavePortfolioItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const primaryTitle = formTitleAr.trim() || formTitleFr.trim() || formTitleEn.trim();
    if (!primaryTitle || !formImageSrc.trim()) {
      showToast(
        'error',
        isAr
          ? 'يرجى رفع صورة أو إدخال رابط الصورة مع العنوان.'
          : 'Veuillez fournir une image et un titre.',
      );
      return;
    }

    setSavingItem(true);
    try {
      const payload = {
        brandLabel: formBrand.trim() || 'WAIL DICO',
        category: formCategory,
        shelvesCount: formShelves,
        maxLoadKg: formLoadKg,
        shapeStyle: formShape,
        accentColor: editingRecord?.accentColor || '#DC2626',
        imageSrc: formImageSrc.trim(),
        locales: {
          ar: {
            title: formTitleAr.trim() || primaryTitle,
            categoryLabel: getCategoryDefaultLabel(formCategory, 'ar'),
            summary: formSummary.trim() || primaryTitle,
            dimensions: formDimensions.trim() || '60 × 40 × 180 cm',
            material: formMaterial.trim() || 'ألواح الفوركس (Forex PVC)',
            highlights: editingRecord?.locales.ar.highlights ?? [
              formMaterial.trim() || 'تصنيع متقن بألواح الفوركس عالية الكثافة',
            ],
          },
          fr: {
            title: formTitleFr.trim() || primaryTitle,
            categoryLabel: getCategoryDefaultLabel(formCategory, 'fr'),
            summary: formSummary.trim() || primaryTitle,
            dimensions: formDimensions.trim() || '60 × 40 × 180 cm',
            material: formMaterial.trim() || 'Panneaux Forex haute densité',
            highlights: editingRecord?.locales.fr.highlights ?? [
              formMaterial.trim() || 'Fabrication sur mesure en Forex haute densité',
            ],
          },
          en: {
            title: formTitleEn.trim() || primaryTitle,
            categoryLabel: getCategoryDefaultLabel(formCategory, 'en'),
            summary: formSummary.trim() || primaryTitle,
            dimensions: formDimensions.trim() || '60 × 40 × 180 cm',
            material: formMaterial.trim() || 'High-density Forex PVC',
            highlights: editingRecord?.locales.en.highlights ?? [
              formMaterial.trim() || 'Custom high-density Forex fabrication',
            ],
          },
        },
      };

      const url = editingRecord
        ? `/api/admin/portfolio/${encodeURIComponent(editingRecord.id)}`
        : '/api/admin/portfolio';
      const method = editingRecord ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { overrides?: SiteOverrides; error?: string };
      if (!res.ok || !data.overrides) {
        showToast('error', data.error || 'Failed to save item');
        return;
      }
      applyOverrides(data.overrides);
      setShowAddForm(false);
      setEditingRecord(null);
      showToast(
        'success',
        editingRecord
          ? isAr
            ? 'تم تحديث العمل بنجاح'
            : 'Projet mis à jour'
          : isAr
            ? 'تمت إضافة الصورة للمعرض بنجاح'
            : 'Photo ajoutée à la galerie',
      );
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/portfolio/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = (await res.json()) as { overrides?: SiteOverrides; error?: string };
    if (res.ok && data.overrides) {
      applyOverrides(data.overrides);
      showToast('success', isAr ? 'تم حذف العنصر من المعرض' : 'Élément supprimé');
    } else {
      showToast('error', data.error || 'Delete failed');
    }
  };

  const handleRestoreItem = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(
      `/api/admin/portfolio/${encodeURIComponent(id)}/restore`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      },
    );
    const data = (await res.json()) as { overrides?: SiteOverrides };
    if (res.ok && data.overrides) {
      applyOverrides(data.overrides);
      showToast('success', isAr ? 'تم استرجاع العنصر' : 'Élément restauré');
    }
  };

  const handleSaveContactAndBranding = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!adminToken) return;
    setSavingContact(true);
    try {
      const latNum = Number(cLat);
      const lngNum = Number(cLng);
      const res = await fetch('/api/admin/contact', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          contact: {
            brandName: cBrandName.trim(),
            whatsappDisplay: cWhatsappDisplay.trim(),
            whatsappRaw: cWhatsappRaw.trim() || normalizeWhatsappRaw(cWhatsappDisplay),
            phoneDisplay: cPhoneDisplay.trim(),
            phoneHref: cPhoneHref.trim() || normalizePhoneHref(cPhoneDisplay),
            facebookUrl: cFacebookUrl.trim(),
            instagramUrl: cInstagramUrl.trim(),
            instagramHandle: cInstagramHandle.trim(),
            tiktokUrl: cTiktokUrl.trim(),
            tiktokHandle: cTiktokHandle.trim(),
            mapsUrl: cMapsUrl.trim(),
            ...(Number.isFinite(latNum) && Number.isFinite(lngNum)
              ? { locationCoords: { lat: latNum, lng: lngNum } }
              : {}),
            locationLabels: {
              ar: cLocAr.trim(),
              fr: cLocFr.trim(),
              en: cLocEn.trim(),
            },
            logoSrc: bLogoSrc.trim(),
            heroSrc: bHeroSrc.trim(),
          },
          hoursBody: {
            ar: cHoursAr.trim(),
            fr: cHoursFr.trim(),
            en: cHoursEn.trim(),
          },
          hero: {
            ar: { title: hTitleAr.trim(), subtitle: hSubtitleAr.trim() },
            fr: { title: hTitleFr.trim(), subtitle: hSubtitleFr.trim() },
          },
        }),
      });
      const data = (await res.json()) as { overrides?: SiteOverrides; error?: string };
      if (!res.ok || !data.overrides) {
        showToast('error', data.error || 'Update failed');
        return;
      }
      applyOverrides(data.overrides);
      showToast(
        'success',
        isAr
          ? 'تم حفظ بيانات التواصل والحسابات والموقع بنجاح!'
          : 'Données enregistrées et publiées sur le site !',
      );
    } finally {
      setSavingContact(false);
    }
  };

  const handleAddVideo = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken || !newVideoTitle.trim() || !newVideoUrl.trim()) return;
    const res = await fetch('/api/admin/videos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: newVideoTitle.trim(),
        videoSrc: newVideoUrl.trim(),
        posterSrc: newVideoPoster.trim() || undefined,
        summary: newVideoSummary.trim() || newVideoTitle.trim(),
      }),
    });
    const data = (await res.json()) as { overrides?: SiteOverrides; error?: string };
    if (res.ok && data.overrides) {
      applyOverrides(data.overrides);
      setNewVideoTitle('');
      setNewVideoUrl('');
      setNewVideoPoster('');
      setNewVideoSummary('');
      showToast('success', isAr ? 'تمت إضافة الفيديو' : 'Vidéo ajoutée');
    } else {
      showToast('error', data.error || 'Error adding video');
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/videos/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = (await res.json()) as { overrides?: SiteOverrides };
    if (res.ok && data.overrides) {
      applyOverrides(data.overrides);
      showToast('success', isAr ? 'تم حذف الفيديو' : 'Vidéo supprimée');
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ currentPassword: currPass, newPassword: newPass }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok && data.ok) {
      setCurrPass('');
      setNewPass('');
      showToast('success', isAr ? 'تم تغيير كلمة المرور بنجاح' : 'Mot de passe modifié');
    } else {
      showToast('error', data.error || 'Failed to update password');
    }
  };

  const handleResetAll = async () => {
    if (!adminToken) return;
    const res = await fetch('/api/admin/reset', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const data = (await res.json()) as { overrides?: SiteOverrides };
    if (res.ok && data.overrides) {
      applyOverrides(data.overrides);
      showToast(
        'success',
        isAr ? 'تمت استعادة البيانات الافتراضية للموقع' : 'Données réinitialisées',
      );
    }
  };

  const handleResetAnalytics = async () => {
    if (!adminToken) return;
    const res = await fetch('/api/admin/analytics/reset', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await fetchAnalytics();
      showToast(
        'success',
        isAr ? 'تم تصفير عداد الزوار بنجاح' : 'Statistiques réinitialisées',
      );
    }
  };

  // LOGIN SCREEN
  if (!adminToken) {
    return (
      <section className="min-h-[75vh] bg-slate-950 py-16 text-white sm:py-24">
        <div className="mx-auto max-w-md px-4 sm:px-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-xl sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-xl font-extrabold text-white">
                  {isAr ? 'لوحة الإدارة الشاملة' : 'Espace Administration'}
                </h1>
                <p className="text-xs font-medium text-slate-400">
                  WAIL DICO Control Center
                </p>
              </div>
            </div>

            {statusInfo?.setupRequired && (
              <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-200">
                {isAr
                  ? 'أول تشغيل: أدخل البريد الإلكتروني للإدارة وكلمة المرور التي تريد تعيينها وتفعيلها للدخول فوراً.'
                  : 'Première activation : définissez le mot de passe administrateur pour activer l’accès.'}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  {isAr ? 'البريد الإلكتروني للإدارة' : 'Email administrateur'}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={isAr ? 'أدخل البريد الإلكتروني للإدارة' : 'admin@domain.com'}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  {isAr ? 'كلمة المرور' : 'Mot de passe'}
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 pe-10 text-sm text-white placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 end-0 flex items-center px-3 text-slate-400 hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading || statusLoading}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>
                  {authLoading || statusLoading
                    ? isAr
                      ? 'جاري التحقق…'
                      : 'Vérification…'
                    : statusInfo?.setupRequired
                      ? isAr
                        ? 'تفعيل كلمة المرور والدخول'
                        : 'Activer et accéder'
                      : isAr
                        ? 'تسجيل الدخول للوحة الإدارة'
                        : 'Se connecter'}
                </span>
              </button>
            </form>

            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="mt-5 w-full text-center text-xs font-semibold text-slate-400 hover:text-white"
            >
              {isAr ? '← العودة إلى الموقع الرئيسي' : '← Retour au site'}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // AUTHENTICATED ADMIN DASHBOARD
  return (
    <section className="min-h-screen bg-slate-100 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Toast notification */}
        {toast && (
          <div
            className={`fixed bottom-5 end-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-bold shadow-lg ${
              toast.type === 'success'
                ? 'border-emerald-200 bg-emerald-600 text-white'
                : 'border-red-200 bg-red-600 text-white'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast.text}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-red-600">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{activeAdminEmail || (isAr ? 'حساب الإدارة' : 'Admin')}</span>
            </div>
            <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-950 sm:text-3xl">
              {isAr ? 'مركز التحكم الشامل — WAIL DICO' : 'Panneau d’administration WAIL DICO'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {isAr
                ? 'أضف الصور، عدّل أو احذف أي عمل، وحدّث أرقام الهاتف وحسابات التواصل والخريطة مباشرة.'
                : 'Ajoutez des photos, modifiez ou supprimez des projets, et mettez à jour vos coordonnées et réseaux.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('works')}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              <Eye className="h-4 w-4" />
              <span>{isAr ? 'معاينة المعرض' : 'Voir la galerie'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
            >
              <Phone className="h-4 w-4" />
              <span>{isAr ? 'معاينة صفحة التواصل' : 'Voir Contact'}</span>
            </button>
            <button
              type="button"
              onClick={clearAdminSession}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <LogOut className="h-4 w-4" />
              <span>{isAr ? 'خروج' : 'Déconnexion'}</span>
            </button>
          </div>
        </div>

        {/* Quick Visitor Discovery Strip */}
        {analytics && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-xs">
            <div className="flex flex-wrap items-center gap-5 text-xs font-bold">
              <span className="inline-flex items-center gap-2 text-emerald-700">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <span>
                  {isAr
                    ? `متصلون الآن: ${analytics.liveVisitorsNow}`
                    : `En ligne : ${analytics.liveVisitorsNow}`}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-800">
                <Users className="h-3.5 w-3.5 text-red-600" />
                <span>
                  {isAr
                    ? `زوار اليوم: ${analytics.todayUnique} (${analytics.todayViews} تصفح)`
                    : `Aujourd’hui : ${analytics.todayUnique} visiteurs (${analytics.todayViews} vues)`}
                </span>
              </span>
              <span className="text-slate-600">
                {isAr
                  ? `إجمالي الزيارات: ${analytics.totalViews}`
                  : `Total visites : ${analytics.totalViews}`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-red-600 hover:text-red-700"
            >
              <BarChart3 className="h-4 w-4" />
              <span>{isAr ? 'فتح مخطط الزوار التفصيلي ←' : 'Voir le graphique complet →'}</span>
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {(
            [
              {
                key: 'portfolio',
                icon: LayoutGrid,
                label: isAr
                  ? `الصور والأعمال (${rawActiveItems.length})`
                  : `Photos & Projets (${rawActiveItems.length})`,
              },
              {
                key: 'analytics',
                icon: BarChart3,
                label: isAr
                  ? `مخطط الزوار (${analytics?.totalViews ?? 0})`
                  : `Statistiques (${analytics?.totalViews ?? 0})`,
              },
              {
                key: 'contact',
                icon: Phone,
                label: isAr ? 'الهواتف والحسابات والخريطة' : 'Téléphones, Réseaux & Carte',
              },
              {
                key: 'branding',
                icon: Sparkles,
                label: isAr ? 'الواجهة والشعار والفيديو' : 'Logo, Hero & Vidéos',
              },
              {
                key: 'security',
                icon: KeyRound,
                label: isAr ? 'الأمان والاستعادة' : 'Sécurité & Reset',
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveTab(tab.key);
                  if (tab.key === 'analytics') {
                    void fetchAnalytics();
                  }
                }}
                className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                  active
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 0: VISITOR ANALYTICS & CHART */}
        {activeTab === 'analytics' && (
          <VisitorAnalyticsPanel
            analytics={analytics}
            loading={analyticsLoading}
            lang={lang}
            onRefresh={() => void fetchAnalytics()}
            onResetAnalytics={handleResetAnalytics}
          />
        )}

        {/* TAB 1: PORTFOLIO & PHOTOS */}
        {activeTab === 'portfolio' && (
          <div className="mt-6 space-y-6">
            {/* Toolbar */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      isAr ? 'ابحث باسم المشروع أو القسم…' : 'Rechercher un projet…'
                    }
                    className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pe-3 ps-9 text-sm text-slate-900 focus:border-red-500 focus:bg-white focus:outline-none"
                  />
                </div>

                <select
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value as 'all' | PortfolioCategory)}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-red-500 focus:outline-none"
                >
                  <option value="all">{isAr ? 'كل الأقسام' : 'Toutes catégories'}</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {isAr ? c.labelAr : lang === 'fr' ? c.labelFr : c.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700"
              >
                <Plus className="h-4 w-4" />
                <span>{isAr ? 'إضافة صورة / مشروع جديد' : 'Ajouter une photo / projet'}</span>
              </button>
            </div>

            {/* Portfolio Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredPortfolio.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                >
                  <div className="relative aspect-[4/3] w-full bg-slate-100">
                    <img
                      src={item.imageSrc}
                      alt={item.locales[lang].title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute start-2 top-2 flex gap-1.5">
                      {item.isCustom && (
                        <span className="rounded bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
                          {isAr ? 'مضاف حديثاً' : 'Ajouté'}
                        </span>
                      )}
                      {item.isEdited && (
                        <span className="rounded bg-amber-600 px-2 py-0.5 text-[11px] font-bold text-white">
                          {isAr ? 'معدّل' : 'Modifié'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-xs font-bold text-red-600">
                        {item.locales[lang].categoryLabel}
                      </p>
                      <h3 className="mt-1 line-clamp-2 font-display text-sm font-bold text-slate-950">
                        {item.locales[lang].title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.brandLabel} · {item.locales[lang].dimensions}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>{isAr ? 'تعديل' : 'Modifier'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{isAr ? 'حذف' : 'Supprimer'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Deleted built-in items restore list */}
            {rawDeletedItems.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-display text-base font-bold text-slate-950">
                  {isAr
                    ? `الأعمال المحذوفة (${rawDeletedItems.length}) — يمكنك استرجاعها`
                    : `Projets masqués (${rawDeletedItems.length})`}
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {rawDeletedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.imageSrc}
                          alt={item.locales[lang].title}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover"
                        />
                        <p className="truncate text-xs font-bold text-slate-800">
                          {item.locales[lang].title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRestoreItem(item.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{isAr ? 'استرجاع' : 'Restaurer'}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PHONES, SOCIAL ACCOUNTS & MAP */}
        {activeTab === 'contact' && (
          <form
            onSubmit={handleSaveContactAndBranding}
            className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="font-display text-xl font-extrabold text-slate-950">
                  {isAr
                    ? 'تعديل أرقام الهاتف، حسابات التواصل، والموقع'
                    : 'Coordonnées, Réseaux Sociaux & Localisation'}
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  {isAr
                    ? 'أي تعديل تحفظه هنا يتحدث فوراً في الهيرو، الفوتر، صفحة التواصل، وروابط الواتساب.'
                    : 'Toute modification est appliquée immédiatement sur tout le site.'}
                </p>
              </div>
              <button
                type="submit"
                disabled={savingContact}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{savingContact ? (isAr ? 'جاري الحفظ…' : 'Enregistrement…') : isAr ? 'حفظ التعديلات' : 'Enregistrer'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'رقم الواتساب (للعرض)' : 'Numéro WhatsApp (affiché)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cWhatsappDisplay}
                  onChange={(e) => {
                    setCWhatsappDisplay(e.target.value);
                    setCWhatsappRaw(normalizeWhatsappRaw(e.target.value));
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'رقم الواتساب الدولي (بدون +)' : 'WhatsApp international (sans +)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cWhatsappRaw}
                  onChange={(e) => setCWhatsappRaw(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono-nums text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'رقم الهاتف المباشر (للعرض)' : 'Téléphone direct (affiché)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cPhoneDisplay}
                  onChange={(e) => {
                    setCPhoneDisplay(e.target.value);
                    setCPhoneHref(normalizePhoneHref(e.target.value));
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'رابط الاتصال المباشر (tel:)' : 'Lien appel (tel:)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cPhoneHref}
                  onChange={(e) => setCPhoneHref(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono-nums text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'رابط صفحة فيسبوك (Facebook URL)' : 'Lien Facebook'}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={cFacebookUrl}
                  onChange={(e) => setCFacebookUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'رابط إنستغرام (Instagram URL)' : 'Lien Instagram'}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={cInstagramUrl}
                  onChange={(e) => setCInstagramUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'معرّف إنستغرام (@handle)' : 'Nom compte Instagram'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cInstagramHandle}
                  onChange={(e) => setCInstagramHandle(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'رابط تيك توك (TikTok URL)' : 'Lien TikTok'}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={cTiktokUrl}
                  onChange={(e) => setCTiktokUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'معرّف تيك توك (@handle)' : 'Nom compte TikTok'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cTiktokHandle}
                  onChange={(e) => setCTiktokHandle(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'رابط الموقع على خرائط جوجل (Google Maps)' : 'Lien Google Maps'}
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={cMapsUrl}
                  onChange={(e) => setCMapsUrl(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'خط العرض (Latitude)' : 'Latitude'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cLat}
                  onChange={(e) => setCLat(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono-nums text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'خط الطول (Longitude)' : 'Longitude'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cLng}
                  onChange={(e) => setCLng(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono-nums text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'اسم الموقع بالعربية' : 'Localisation (AR)'}
                </label>
                <input
                  type="text"
                  value={cLocAr}
                  onChange={(e) => setCLocAr(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'اسم الموقع بالفرنسية' : 'Localisation (FR)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={cLocFr}
                  onChange={(e) => setCLocFr(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700">
                  {isAr ? 'أوقات العمل والاستقبال (عربي)' : 'Horaires d’ouverture (AR)'}
                </label>
                <textarea
                  rows={2}
                  value={cHoursAr}
                  onChange={(e) => setCHoursAr(e.target.value)}
                  placeholder={isAr ? 'اتركه فارغاً لاستخدام النص الافتراضي…' : ''}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-950 focus:border-red-500 focus:outline-none"
                />
              </div>
            </div>
          </form>
        )}

        {/* TAB 3: BRANDING, HERO & VIDEOS */}
        {activeTab === 'branding' && (
          <div className="mt-6 space-y-6">
            <form
              onSubmit={handleSaveContactAndBranding}
              className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <h2 className="font-display text-xl font-extrabold text-slate-950">
                  {isAr ? 'الشعار والواجهة الرئيسية (Hero)' : 'Logo & Section Hero'}
                </h2>
                <button
                  type="submit"
                  disabled={savingContact}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
                >
                  <Save className="h-4 w-4" />
                  <span>{isAr ? 'حفظ التغييرات' : 'Enregistrer'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'اسم العلامة التجارية' : 'Nom de marque'}
                  </label>
                  <input
                    type="text"
                    value={cBrandName}
                    onChange={(e) => setCBrandName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-bold text-slate-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'رابط الشعار (Logo) أو ارفع صورة' : 'Logo (URL ou upload)'}
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={bLogoSrc}
                      onChange={(e) => setBLogoSrc(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-950"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{isAr ? 'رفع' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (ev) => {
                          const f = ev.target.files?.[0];
                          if (!f) return;
                          const url = await uploadFileToServer(f);
                          if (url) setBLogoSrc(url);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'صورة الخلفية الرئيسية (Hero)' : 'Image principale (Hero)'}
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={bHeroSrc}
                      onChange={(e) => setBHeroSrc(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-950"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{isAr ? 'رفع صورة جديدة' : 'Changer'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (ev) => {
                          const f = ev.target.files?.[0];
                          if (!f) return;
                          const url = await uploadFileToServer(f);
                          if (url) setBHeroSrc(url);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'عنوان الواجهة الرئيسي (عربي - اختياري)' : 'Titre Hero (AR)'}
                  </label>
                  <input
                    type="text"
                    value={hTitleAr}
                    onChange={(e) => setHTitleAr(e.target.value)}
                    placeholder={isAr ? 'اتركه فارغاً للافتراضي…' : ''}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-950"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'عنوان الواجهة الرئيسي (فرنسي - اختياري)' : 'Titre Hero (FR)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={hTitleFr}
                    onChange={(e) => setHTitleFr(e.target.value)}
                    placeholder="Laisser vide par défaut…"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-950"
                  />
                </div>
              </div>
            </form>

            {/* Videos Manager */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
                <Film className="h-5 w-5 text-red-600" />
                <h2 className="font-display text-lg font-extrabold text-slate-950">
                  {isAr ? 'إدارة الفيديوهات' : 'Gestion des vidéos'}
                </h2>
              </div>

              <form onSubmit={handleAddVideo} className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                <input
                  type="text"
                  required
                  value={newVideoTitle}
                  onChange={(e) => setNewVideoTitle(e.target.value)}
                  placeholder={isAr ? 'عنوان الفيديو…' : 'Titre de la vidéo…'}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={newVideoUrl}
                  onChange={(e) => setNewVideoUrl(e.target.value)}
                  placeholder={isAr ? 'رابط الفيديو (.mp4)…' : 'URL vidéo (.mp4)…'}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-red-600"
                >
                  <Plus className="h-4 w-4" />
                  <span>{isAr ? 'إضافة فيديو' : 'Ajouter vidéo'}</span>
                </button>
              </form>

              <div className="mt-4 space-y-2.5">
                {rawActiveVideos.map((vid) => (
                  <div
                    key={vid.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-950">
                        {vid.locales[lang].title}
                      </p>
                      <p dir="ltr" className="truncate text-xs text-slate-500">
                        {vid.videoSrc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteVideo(vid.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{isAr ? 'حذف' : 'Supprimer'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SECURITY & RESET */}
        {activeTab === 'security' && (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <form
              onSubmit={handleChangePassword}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="font-display text-lg font-extrabold text-slate-950">
                {isAr ? 'تغيير كلمة مرور الإدارة' : 'Changer le mot de passe'}
              </h2>
              {statusInfo?.envPasswordActive ? (
                <p className="rounded-lg bg-slate-100 p-3 text-xs text-slate-700">
                  {isAr
                    ? 'كلمة المرور مضبوطة عبر متغير البيئة ADMIN_PASSWORD في إعدادات المشروع.'
                    : 'Mot de passe géré via ADMIN_PASSWORD dans les secrets du projet.'}
                </p>
              ) : (
                <>
                  <input
                    type="password"
                    required
                    value={currPass}
                    onChange={(e) => setCurrPass(e.target.value)}
                    placeholder={isAr ? 'كلمة المرور الحالية' : 'Mot de passe actuel'}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder={isAr ? 'كلمة المرور الجديدة (6+ أحرف)' : 'Nouveau mot de passe'}
                    className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-600"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>{isAr ? 'تحديث كلمة المرور' : 'Mettre à jour'}</span>
                  </button>
                </>
              )}
            </form>

            <div className="flex flex-col justify-between rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-950">
                  {isAr ? 'استعادة البيانات الافتراضية' : 'Réinitialiser le site'}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {isAr
                    ? 'إلغاء جميع التعديلات وإرجاع الصور والأرقام الافتراضية الأصلية (مع بقاء حساب الإدارة محمياً).'
                    : 'Réinitialise toutes les modifications personnalisées vers les valeurs d’origine.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetAll}
                className="mt-5 inline-flex w-fit items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700 hover:bg-red-100"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{isAr ? 'استعادة الإعدادات الافتراضية' : 'Tout réinitialiser'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ADD / EDIT PORTFOLIO MODAL */}
      {showAddForm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setShowAddForm(false)}
        >
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="font-display text-lg font-extrabold text-slate-950">
                {editingRecord
                  ? isAr
                    ? 'تعديل بيانات المشروع والصورة'
                    : 'Modifier le projet'
                  : isAr
                    ? 'إضافة صورة وعمل جديد للمعرض'
                    : 'Ajouter une nouvelle photo / réalisation'}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSavePortfolioItem} className="mt-5 space-y-4">
              {/* Image uploader & preview */}
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  {formImageSrc ? (
                    <img
                      src={formImageSrc}
                      alt="Preview"
                      className="h-24 w-24 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                  ) : (
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400">
                      <ImagePlus className="h-8 w-8" />
                    </div>
                  )}

                  <div className="flex-1 space-y-2 w-full">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-950 px-4 py-2 text-xs font-bold text-white hover:bg-red-600">
                      <Upload className="h-4 w-4" />
                      <span>
                        {uploadingImage
                          ? isAr
                            ? 'جاري الرفع…'
                            : 'Envoi…'
                          : isAr
                            ? 'اختر صورة من الهاتف أو الحاسوب'
                            : 'Choisir une photo depuis l’appareil'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleItemImageUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={formImageSrc}
                      onChange={(e) => setFormImageSrc(e.target.value)}
                      placeholder={
                        isAr
                          ? 'أو الصق رابط الصورة هنا (/assets/... أو https://...)'
                          : 'Ou collez le lien de l’image…'
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'القسم (التصنيف)' : 'Catégorie'}
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as PortfolioCategory)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.key} value={c.key}>
                        {isAr ? c.labelAr : lang === 'fr' ? c.labelFr : c.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'اسم العلامة / المشروع' : 'Nom de marque'}
                  </label>
                  <input
                    type="text"
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'عنوان العمل (بالعربية) *' : 'Titre du projet (AR/FR) *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitleAr}
                    onChange={(e) => setFormTitleAr(e.target.value)}
                    placeholder={
                      isAr
                        ? 'مثال: تغليف واجهة محل تجاري بالفوركس والإضاءة LED'
                        : 'Titre principal…'
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'العنوان بالفرنسية (اختياري)' : 'Titre FR (optionnel)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={formTitleFr}
                    onChange={(e) => setFormTitleFr(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'العنوان بالإنجليزية (اختياري)' : 'Titre EN (optionnel)'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={formTitleEn}
                    onChange={(e) => setFormTitleEn(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'وصف العمل' : 'Description'}
                  </label>
                  <textarea
                    rows={2}
                    value={formSummary}
                    onChange={(e) => setFormSummary(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'الأبعاد' : 'Dimensions'}
                  </label>
                  <input
                    type="text"
                    value={formDimensions}
                    onChange={(e) => setFormDimensions(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'المادة والتنفيذ' : 'Matériau'}
                  </label>
                  <input
                    type="text"
                    value={formMaterial}
                    onChange={(e) => setFormMaterial(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'عدد الرفوف' : 'Étagères'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={formShelves}
                    onChange={(e) => setFormShelves(Number(e.target.value) || 4)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    {isAr ? 'قدرة التحمل (كغ)' : 'Charge max (kg)'}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={500}
                    value={formLoadKg}
                    onChange={(e) => setFormLoadKg(Number(e.target.value) || 50)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  {isAr ? 'إلغاء' : 'Annuler'}
                </button>
                <button
                  type="submit"
                  disabled={savingItem}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>
                    {savingItem
                      ? isAr
                        ? 'جاري الحفظ…'
                        : 'Enregistrement…'
                      : isAr
                        ? 'حفظ ونشر'
                        : 'Enregistrer'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
