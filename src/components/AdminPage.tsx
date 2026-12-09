import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Link2,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Shield,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  type ChangeEvent,
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  type ContactOverrides,
  type CustomPortfolioEntry,
  type CustomVideoEntry,
  useSiteData,
} from '../context/SiteDataContext';
import type { PortfolioCategory } from '../data/portfolioData';
import type { Language } from '../i18n/translations';

interface AdminPageProps {
  lang: Language;
  onBackHome: () => void;
}

type AdminTab = 'analytics' | 'orders' | 'upload' | 'catalog' | 'settings';
type OrderStatus = 'new' | 'contacted' | 'in_production' | 'completed' | 'archived';

interface OrderRecord {
  id: string;
  createdAt: string;
  brandName: string;
  phone: string;
  productType: string;
  shapeStyle: string;
  shelvesCount: number;
  quantityTier: string;
  lang: string;
  status: OrderStatus;
  adminNote: string;
}

interface UploadedFileRecord {
  filename: string;
  url: string;
  kind: 'image' | 'video';
  mimeType: string;
  size: number;
  originalName: string;
  uploadedAt: string;
}

interface BackupFileInfo {
  filename: string;
  size: number;
  createdAt: string;
}

interface DashboardData {
  analytics: {
    totalVisits: number;
    uniqueVisitors: number;
    whatsappClicks: number;
    byPage: Record<string, number>;
    byLang: Record<string, number>;
    byDevice: Record<string, number>;
    byDay: Record<string, number>;
    recentVisits: {
      ts: string;
      page: string;
      lang: string;
      device: string;
      visitorHash: string;
    }[];
  };
  orders: OrderRecord[];
  uploads: UploadedFileRecord[];
  customPortfolio: CustomPortfolioEntry[];
  hiddenPortfolioIds: string[];
  customVideos: CustomVideoEntry[];
  hiddenVideoIds: string[];
  contactOverrides: ContactOverrides;
  envManagedPassword: boolean;
  security: {
    twoFactorEnabled: boolean;
    keyVersion: number;
    backups: BackupFileInfo[];
  };
}

interface PendingMedia {
  url: string;
  kind: 'image' | 'video';
  label: string;
}

const ADMIN_COPY: Record<
  Language,
  {
    loginTitle: string;
    setupTitle: string;
    loginSubtitle: string;
    setupSubtitle: string;
    emailLabel: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    totpLabel: string;
    loginBtn: string;
    setupBtn: string;
    signingInBtn: string;
    retryBtn: string;
    backBtn: string;
    serverUnreachableTitle: string;
    serverUnreachableHint: string;
    setupLockedTitle: string;
    setupLockedHint: string;
    envManagedLoginHint: string;
    consoleTitle: string;
    logoutBtn: string;
    refreshBtn: string;
    tabs: Record<AdminTab, string>;
    kpiVisits: string;
    kpiUnique: string;
    kpiOrders: string;
    kpiWhatsapp: string;
    dailyTitle: string;
    byPageTitle: string;
    byLangTitle: string;
    byDeviceTitle: string;
    recentTitle: string;
    resetStatsBtn: string;
    noData: string;
    ordersEmpty: string;
    orderStatuses: Record<OrderStatus, string>;
    notePlaceholder: string;
    saveBtn: string;
    deleteBtn: string;
    waReply: string;
    uploadTitle: string;
    uploadHint: string;
    uploading: string;
    chooseFile: string;
    urlOrTitle: string;
    urlKindImage: string;
    urlKindVideo: string;
    urlApplyBtn: string;
    publishPhotoTitle: string;
    publishVideoTitle: string;
    titleAr: string;
    titleFr: string;
    brandLabel: string;
    categoryLabel: string;
    dimensionsLabel: string;
    shelvesLabel: string;
    summaryLabel: string;
    publishBtn: string;
    mediaLibraryTitle: string;
    useForPublish: string;
    catalogPhotos: string;
    catalogVideos: string;
    searchPlaceholder: string;
    visibleLabel: string;
    hiddenLabel: string;
    settingsTitle: string;
    saveSettings: string;
    savedOk: string;
    securityTitle: string;
    changePasswordTitle: string;
    currentPasswordLabel: string;
    newPasswordLabel: string;
    updatePasswordBtn: string;
    envPasswordNotice: string;
    twoFaTitle: string;
    twoFaEnabledBadge: string;
    twoFaDisabledBadge: string;
    setup2faBtn: string;
    enable2faBtn: string;
    disable2faBtn: string;
    rotateKeysBtn: string;
    backupsTitle: string;
    createBackupBtn: string;
    downloadJsonBackupBtn: string;
  }
> = {
  ar: {
    loginTitle: 'دخول الإدارة — WAIL DICO',
    setupTitle: 'إعداد كلمة مرور الإدارة لأول مرة',
    loginSubtitle: 'أدخل بريد الإدارة الإلكتروني وكلمة المرور للدخول مباشرة إلى لوحة التحكم.',
    setupSubtitle: 'لا توجد كلمة مرور مهيّأة بعد. أنشئ كلمة مرور الإدارة الآن (6 أحرف على الأقل).',
    emailLabel: 'البريد الإلكتروني للإدارة',
    passwordLabel: 'كلمة المرور',
    confirmPasswordLabel: 'تأكيد كلمة المرور',
    totpLabel: 'رمز التحقق الثنائي (6 أرقام أو رمز احتياطي)',
    loginBtn: 'دخول إلى لوحة الإدارة',
    setupBtn: 'إنشاء كلمة المرور والدخول',
    signingInBtn: 'جاري التحقق...',
    retryBtn: 'إعادة المحاولة',
    backBtn: 'العودة إلى الموقع',
    serverUnreachableTitle: 'تنبيه: خادم الإدارة (/api) غير متصل على هذا الرابط',
    serverUnreachableHint: 'تأكد من تشغيل الخادم أو إعادة نشر التحديث الأخير ثم اضغط إعادة المحاولة.',
    setupLockedTitle: 'تسجيل دخول الإدارة مقفل للحماية حتى يتم ضبط كلمة المرور في الخادم',
    setupLockedHint: 'لا يمكن إنشاء كلمة مرور من المتصفح على الخادم المنشور. أضف ADMIN_PASSWORD و ADMIN_SESSION_SECRET في إعدادات البيئة (Vercel أو Secrets) ثم أعد النشر.',
    envManagedLoginHint: 'كلمة المرور تتحقق من متغير البيئة ADMIN_PASSWORD في إعدادات الخادم (Secrets).',
    consoleTitle: 'لوحة التحكم الشاملة — WAIL DICO',
    logoutBtn: 'تسجيل الخروج',
    refreshBtn: 'تحديث',
    tabs: {
      analytics: 'تحليل الزوار',
      orders: 'الطلبات والرسائل',
      upload: 'رفع صور وفيديو',
      catalog: 'إدارة المعرض',
      settings: 'الإعدادات والأمان',
    },
    kpiVisits: 'إجمالي الزيارات',
    kpiUnique: 'الزوار الفريدون',
    kpiOrders: 'الطلبات المستلمة',
    kpiWhatsapp: 'نقرات واتساب',
    dailyTitle: 'الزيارات اليومية (آخر 14 يوماً)',
    byPageTitle: 'الزيارات حسب الصفحة',
    byLangTitle: 'توزيع اللغات',
    byDeviceTitle: 'نوع الجهاز',
    recentTitle: 'أحدث زيارات الموقع',
    resetStatsBtn: 'تصفير الإحصائيات',
    noData: 'لا توجد بيانات مسجلة بعد.',
    ordersEmpty: 'لم يتم إرسال أي طلب عرض سعر من نموذج الموقع بعد.',
    orderStatuses: {
      new: 'جديد',
      contacted: 'تم التواصل',
      in_production: 'قيد التصنيع',
      completed: 'مكتمل',
      archived: 'مؤرشف',
    },
    notePlaceholder: 'ملاحظة الإدارة الداخلية...',
    saveBtn: 'حفظ',
    deleteBtn: 'حذف',
    waReply: 'مراسلة واتساب',
    uploadTitle: 'رفع ملف من جهازك أو إضافة رابط HTTPS',
    uploadHint: 'يدعم الصور (JPG, PNG, WebP, GIF) والفيديو (MP4, WebM, MOV) حتى 65 ميغابايت.',
    uploading: 'جاري الرفع...',
    chooseFile: 'اختر صورة أو فيديو من جهازك',
    urlOrTitle: 'أو أضف رابط HTTPS مباشر للصورة أو الفيديو',
    urlKindImage: 'صورة',
    urlKindVideo: 'فيديو',
    urlApplyBtn: 'متابعة للنشر',
    publishPhotoTitle: 'نشر الصورة في معرض الأعمال',
    publishVideoTitle: 'نشر الفيديو في قسم الفيديوهات',
    titleAr: 'العنوان بالعربية',
    titleFr: 'العنوان بالفرنسية (اختياري)',
    brandLabel: 'اسم العلامة / العميل',
    categoryLabel: 'القسم',
    dimensionsLabel: 'الأبعاد (مثال: 180 × 60 سم)',
    shelvesLabel: 'عدد الرفوف',
    summaryLabel: 'الوصف',
    publishBtn: 'نشر في الموقع الآن',
    mediaLibraryTitle: 'مكتبة الملفات المرفوعة',
    useForPublish: 'اختيار للنشر',
    catalogPhotos: 'إدارة الصور والمنتجات',
    catalogVideos: 'إدارة الفيديوهات',
    searchPlaceholder: 'بحث باسم المشروع أو العلامة...',
    visibleLabel: 'ظاهر بالموقع',
    hiddenLabel: 'مخفي',
    settingsTitle: 'معلومات الموقع والروابط الرسمية',
    saveSettings: 'حفظ التغييرات على الموقع',
    savedOk: 'تم الحفظ وتحديث الموقع بنجاح',
    securityTitle: 'الأمان وتغيير كلمة المرور والنسخ الاحتياطي',
    changePasswordTitle: 'تغيير كلمة مرور الإدارة',
    currentPasswordLabel: 'كلمة المرور الحالية',
    newPasswordLabel: 'كلمة المرور الجديدة (6 أحرف على الأقل)',
    updatePasswordBtn: 'تحديث كلمة المرور',
    envPasswordNotice: 'كلمة مرور الإدارة مُدارة حالياً عبر متغير ADMIN_PASSWORD في إعدادات Secrets / الخادم. لتغييرها أو مطابقتها، عدّل ADMIN_PASSWORD في إعدادات المشروع ثم أعد التشغيل.',
    twoFaTitle: 'التحقق الثنائي (2FA TOTP)',
    twoFaEnabledBadge: 'مفعّل',
    twoFaDisabledBadge: 'غير مفعّل',
    setup2faBtn: 'توليد مفتاح 2FA',
    enable2faBtn: 'تفعيل 2FA',
    disable2faBtn: 'تعطيل 2FA',
    rotateKeysBtn: 'تدوير مفاتيح الجلسة',
    backupsTitle: 'النسخ الاحتياطية لبيانات الموقع',
    createBackupBtn: 'إنشاء نسخة احتياطية على الخادم',
    downloadJsonBackupBtn: 'تنزيل نسخة محلية (JSON)',
  },
  fr: {
    loginTitle: 'Administration — WAIL DICO',
    setupTitle: 'Configuration initiale du mot de passe',
    loginSubtitle: 'Entrez votre e-mail administrateur et votre mot de passe pour accéder au tableau de bord.',
    setupSubtitle: 'Aucun mot de passe configuré. Créez le mot de passe administrateur (6 caractères minimum).',
    emailLabel: 'E-mail administrateur',
    passwordLabel: 'Mot de passe',
    confirmPasswordLabel: 'Confirmer le mot de passe',
    totpLabel: 'Code 2FA (6 chiffres ou code de secours)',
    loginBtn: 'Accéder à la console',
    setupBtn: 'Créer le mot de passe et entrer',
    signingInBtn: 'Vérification...',
    retryBtn: 'Réessayer',
    backBtn: 'Retour au site',
    serverUnreachableTitle: 'Attention : le serveur d’administration (/api) est inaccessible',
    serverUnreachableHint: 'Assurez-vous que le serveur est actif ou redéployez la dernière version, puis réessayez.',
    setupLockedTitle: 'Connexion admin verrouillée par sécurité',
    setupLockedHint: 'La création de mot de passe via le navigateur est désactivée en production. Définissez ADMIN_PASSWORD et ADMIN_SESSION_SECRET dans les variables d’environnement (Vercel / Secrets) puis redéployez.',
    envManagedLoginHint: 'Le mot de passe est vérifié via ADMIN_PASSWORD dans les variables du serveur (Secrets).',
    consoleTitle: 'Console d’Administration — WAIL DICO',
    logoutBtn: 'Déconnexion',
    refreshBtn: 'Actualiser',
    tabs: {
      analytics: 'Analytique Visiteurs',
      orders: 'Commandes Clients',
      upload: 'Médias & Vidéos',
      catalog: 'Gestion Catalogue',
      settings: 'Paramètres & Sécurité',
    },
    kpiVisits: 'Visites Totales',
    kpiUnique: 'Visiteurs Uniques',
    kpiOrders: 'Devis Reçus',
    kpiWhatsapp: 'Clics WhatsApp',
    dailyTitle: 'Visites quotidiennes (14 derniers jours)',
    byPageTitle: 'Vues par page',
    byLangTitle: 'Répartition par langue',
    byDeviceTitle: 'Appareils',
    recentTitle: 'Activité récente',
    resetStatsBtn: 'Réinitialiser stats',
    noData: 'Aucune donnée enregistrée pour le moment.',
    ordersEmpty: 'Aucune demande de devis soumise pour le moment.',
    orderStatuses: {
      new: 'Nouveau',
      contacted: 'Contacté',
      in_production: 'En fabrication',
      completed: 'Livré',
      archived: 'Archivé',
    },
    notePlaceholder: 'Note interne admin...',
    saveBtn: 'Enregistrer',
    deleteBtn: 'Supprimer',
    waReply: 'Contacter WhatsApp',
    uploadTitle: 'Importer un fichier ou lien HTTPS',
    uploadHint: 'Photos (JPG, PNG, WebP, GIF) et vidéos (MP4, WebM, MOV) jusqu’à 65 Mo.',
    uploading: 'Import en cours...',
    chooseFile: 'Choisir une photo ou vidéo',
    urlOrTitle: 'Ou coller un lien HTTPS direct',
    urlKindImage: 'Photo',
    urlKindVideo: 'Vidéo',
    urlApplyBtn: 'Préparer publication',
    publishPhotoTitle: 'Publier dans la galerie réalisations',
    publishVideoTitle: 'Publier dans la section vidéos',
    titleAr: 'Titre (AR)',
    titleFr: 'Titre (FR)',
    brandLabel: 'Marque / Client',
    categoryLabel: 'Catégorie',
    dimensionsLabel: 'Dimensions (ex: 180 × 60 cm)',
    shelvesLabel: 'Nombre d’étagères',
    summaryLabel: 'Description',
    publishBtn: 'Publier sur le site',
    mediaLibraryTitle: 'Bibliothèque des fichiers importés',
    useForPublish: 'Sélectionner',
    catalogPhotos: 'Gestion Photos & Modèles',
    catalogVideos: 'Gestion Vidéos',
    searchPlaceholder: 'Rechercher par titre ou marque...',
    visibleLabel: 'Visible',
    hiddenLabel: 'Masqué',
    settingsTitle: 'Coordonnées & Liens Officiels du Site',
    saveSettings: 'Enregistrer les paramètres',
    savedOk: 'Modifications enregistrées sur le site',
    securityTitle: 'Sécurité, Mot de passe & Sauvegardes',
    changePasswordTitle: 'Changer le mot de passe',
    currentPasswordLabel: 'Mot de passe actuel',
    newPasswordLabel: 'Nouveau mot de passe (min. 6 caractères)',
    updatePasswordBtn: 'Mettre à jour',
    envPasswordNotice: 'Le mot de passe administrateur est géré par la variable serveur ADMIN_PASSWORD (Secrets). Modifiez-la dans les paramètres du projet pour la changer.',
    twoFaTitle: 'Double authentification (2FA TOTP)',
    twoFaEnabledBadge: 'Activée',
    twoFaDisabledBadge: 'Désactivée',
    setup2faBtn: 'Configurer 2FA',
    enable2faBtn: 'Activer 2FA',
    disable2faBtn: 'Désactiver 2FA',
    rotateKeysBtn: 'Renouveler les clés de session',
    backupsTitle: 'Sauvegardes du site',
    createBackupBtn: 'Créer sauvegarde serveur',
    downloadJsonBackupBtn: 'Télécharger sauvegarde (JSON)',
  },
  en: {
    loginTitle: 'Admin Sign In — WAIL DICO',
    setupTitle: 'First-Time Admin Password Setup',
    loginSubtitle: 'Enter your administrator email and password to manage orders, gallery, and site settings.',
    setupSubtitle: 'No admin password is set yet. Create your password (minimum 6 characters).',
    emailLabel: 'Admin Email',
    passwordLabel: 'Password',
    confirmPasswordLabel: 'Confirm Password',
    totpLabel: '2FA Verification Code (6 digits or backup code)',
    loginBtn: 'Sign In to Admin Console',
    setupBtn: 'Set Password & Sign In',
    signingInBtn: 'Verifying...',
    retryBtn: 'Retry',
    backBtn: 'Back to Website',
    serverUnreachableTitle: 'Notice: Admin API server (/api) is unreachable on this URL',
    serverUnreachableHint: 'Ensure the backend server is running or redeploy the latest build, then click Retry.',
    setupLockedTitle: 'Admin login locked until server secret is configured',
    setupLockedHint: 'Browser password setup is disabled in production. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET in your host environment variables (Vercel / Secrets), then redeploy.',
    envManagedLoginHint: 'Password is verified against server environment secret ADMIN_PASSWORD.',
    consoleTitle: 'Full Admin Console — WAIL DICO',
    logoutBtn: 'Sign Out',
    refreshBtn: 'Refresh',
    tabs: {
      analytics: 'Visitor Analytics',
      orders: 'Client Orders',
      upload: 'Upload Media',
      catalog: 'Catalog Control',
      settings: 'Settings & Security',
    },
    kpiVisits: 'Total Page Views',
    kpiUnique: 'Unique Visitors',
    kpiOrders: 'Quote Orders',
    kpiWhatsapp: 'WhatsApp Clicks',
    dailyTitle: 'Daily Visits (Last 14 Days)',
    byPageTitle: 'Views by Page',
    byLangTitle: 'By Language',
    byDeviceTitle: 'Devices',
    recentTitle: 'Recent Visitor Activity',
    resetStatsBtn: 'Reset Stats',
    noData: 'No analytics data recorded yet.',
    ordersEmpty: 'No customer quote requests submitted yet.',
    orderStatuses: {
      new: 'New',
      contacted: 'Contacted',
      in_production: 'In Production',
      completed: 'Completed',
      archived: 'Archived',
    },
    notePlaceholder: 'Internal admin note...',
    saveBtn: 'Save',
    deleteBtn: 'Delete',
    waReply: 'WhatsApp Reply',
    uploadTitle: 'Upload Media or Add Direct HTTPS Link',
    uploadHint: 'Supports images (JPG, PNG, WebP, GIF) and videos (MP4, WebM, MOV) up to 65 MB.',
    uploading: 'Uploading...',
    chooseFile: 'Select photo or video',
    urlOrTitle: 'Or paste a direct HTTPS media URL',
    urlKindImage: 'Image',
    urlKindVideo: 'Video',
    urlApplyBtn: 'Prepare to Publish',
    publishPhotoTitle: 'Publish Photo to Gallery',
    publishVideoTitle: 'Publish Video to Showcase',
    titleAr: 'Arabic Title',
    titleFr: 'French Title (optional)',
    brandLabel: 'Brand / Client',
    categoryLabel: 'Category',
    dimensionsLabel: 'Dimensions (e.g. 180 × 60 cm)',
    shelvesLabel: 'Shelves Count',
    summaryLabel: 'Summary',
    publishBtn: 'Publish to Live Site',
    mediaLibraryTitle: 'Uploaded Media Library',
    useForPublish: 'Select to Publish',
    catalogPhotos: 'Photos & Builds Control',
    catalogVideos: 'Videos Control',
    searchPlaceholder: 'Search by title or brand...',
    visibleLabel: 'Visible',
    hiddenLabel: 'Hidden',
    settingsTitle: 'Live Site Contact & Official Links',
    saveSettings: 'Save Site Changes',
    savedOk: 'Changes saved and published live',
    securityTitle: 'Security, Password & Backups',
    changePasswordTitle: 'Change Admin Password',
    currentPasswordLabel: 'Current Password',
    newPasswordLabel: 'New Password (min 6 chars)',
    updatePasswordBtn: 'Update Password',
    envPasswordNotice: 'Admin password is currently managed by the server secret ADMIN_PASSWORD. Update it in project Secrets / Environment Variables and restart.',
    twoFaTitle: 'Two-Factor Authentication (2FA TOTP)',
    twoFaEnabledBadge: 'Enabled',
    twoFaDisabledBadge: 'Disabled',
    setup2faBtn: 'Generate 2FA Secret',
    enable2faBtn: 'Enable 2FA',
    disable2faBtn: 'Disable 2FA',
    rotateKeysBtn: 'Rotate Session Keys',
    backupsTitle: 'Site Data Backups',
    createBackupBtn: 'Create Server Backup',
    downloadJsonBackupBtn: 'Download Local Backup (JSON)',
  },
};

function formatWhatsappPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0') && digits.length === 10) return `213${digits.slice(1)}`;
  return digits;
}

export function AdminPage({ lang, onBackHome }: AdminPageProps) {
  const {
    contact,
    rawBuiltinPortfolio,
    rawBuiltinVideos,
    ensureCatalogLoaded,
    refreshSiteState,
  } = useSiteData();
  const t = ADMIN_COPY[lang];

  const [token, setToken] = useState('');
  const [sessionEmail, setSessionEmail] = useState('');

  const [authStatus, setAuthStatus] = useState<{
    needsSetup: boolean;
    envManaged: boolean;
    setupLockedInProd: boolean;
  } | null>(null);
  const [serverUnreachable, setServerUnreachable] = useState(false);
  const [serverUnreachableReason, setServerUnreachableReason] = useState('');

  // Login / setup form state (always blank by default — never prefilled)
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [requires2fa, setRequires2fa] = useState(false);
  const [totpLoginCode, setTotpLoginCode] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loadingDash, setLoadingDash] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [actionErr, setActionErr] = useState('');

  // Orders
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  // Media upload / publish
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState('');
  const [directUrlInput, setDirectUrlInput] = useState('');
  const [directUrlKind, setDirectUrlKind] = useState<'image' | 'video'>('image');
  const [selectedMedia, setSelectedMedia] = useState<PendingMedia | null>(null);
  const [pubTitleAr, setPubTitleAr] = useState('');
  const [pubTitleFr, setPubTitleFr] = useState('');
  const [pubBrand, setPubBrand] = useState('WAIL DICO');
  const [pubCategory, setPubCategory] = useState<PortfolioCategory>('perfumes');
  const [pubDimensions, setPubDimensions] = useState('180 × 60 × 40 سم');
  const [pubShelves, setPubShelves] = useState(4);
  const [pubSummary, setPubSummary] = useState('');

  // Catalog search
  const [catalogSearch, setCatalogSearch] = useState('');

  // Contact overrides
  const [brandNameDraft, setBrandNameDraft] = useState('');
  const [phoneDraft, setPhoneDraft] = useState('');
  const [whatsappDraft, setWhatsappDraft] = useState('');
  const [mapsDraft, setMapsDraft] = useState('');
  const [fbDraft, setFbDraft] = useState('');
  const [igDraft, setIgDraft] = useState('');
  const [tiktokDraft, setTiktokDraft] = useState('');

  // Security actions
  const [curPassDraft, setCurPassDraft] = useState('');
  const [newPassDraft, setNewPassDraft] = useState('');
  const [pending2faSecret, setPending2faSecret] = useState('');
  const [pending2faUri, setPending2faUri] = useState('');
  const [twoFaConfirmCode, setTwoFaConfirmCode] = useState('');
  const [twoFaDisableCode, setTwoFaDisableCode] = useState('');
  const [backupCodesOnce, setBackupCodesOnce] = useState<string[]>([]);

  const clearSession = useCallback(() => {
    setToken('');
    setSessionEmail('');
    setDashboard(null);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem('wail_dico_admin_token');
        window.sessionStorage.removeItem('wail_dico_admin_email');
      } catch {
        // Ignore storage errors
      }
    }
  }, []);

  const flashFeedback = useCallback((msg: string) => {
    setActionErr('');
    setFeedbackMsg(msg);
    window.setTimeout(() => setFeedbackMsg(''), 3500);
  }, []);

  const flashError = useCallback(
    (msg?: string) => {
      setFeedbackMsg('');
      const fallback =
        lang === 'ar'
          ? 'تعذر إتمام العملية. يرجى المحاولة مجدداً.'
          : lang === 'fr'
            ? 'Échec de l’opération. Veuillez réessayer.'
            : 'Operation failed. Please try again.';
      setActionErr(msg || fallback);
      window.setTimeout(() => setActionErr(''), 5500);
    },
    [lang],
  );

  const checkAuthStatus = useCallback(async () => {
    setServerUnreachable(false);
    setServerUnreachableReason('');
    try {
      const res = await fetch('/api/admin/auth-status', { cache: 'no-store' });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || !ct.includes('application/json')) {
        setServerUnreachable(true);
        setServerUnreachableReason(`HTTP ${res.status} · ${ct || 'no content-type'}`);
        return;
      }
      const data = (await res.json()) as {
        needsSetup?: boolean;
        envManaged?: boolean;
        setupLockedInProd?: boolean;
      };
      setAuthStatus({
        needsSetup: Boolean(data.needsSetup),
        envManaged: Boolean(data.envManaged),
        setupLockedInProd: Boolean(data.setupLockedInProd),
      });
    } catch (err) {
      setServerUnreachable(true);
      setServerUnreachableReason(err instanceof Error ? err.message : 'Network error');
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem('wail_dico_admin_token');
        window.sessionStorage.removeItem('wail_dico_admin_email');
      } catch {
        // Ignore storage errors
      }
    }
    void checkAuthStatus();
  }, [checkAuthStatus]);

  const apiFetch = useCallback(
    async (url: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      const res = await fetch(url, { ...init, headers });
      if (res.status === 401) {
        clearSession();
      }
      return res;
    },
    [token, clearSession],
  );

  const fetchDashboard = useCallback(async () => {
    if (!token) return;
    setLoadingDash(true);
    try {
      const res = await apiFetch('/api/admin/dashboard', { cache: 'no-store' });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (res.status === 401) {
        return;
      }
      if (!res.ok || !ct.includes('application/json')) {
        flashError();
        return;
      }
      const data = (await res.json()) as DashboardData;
      setDashboard(data);
      const drafts: Record<string, string> = {};
      for (const o of data.orders) {
        drafts[o.id] = o.adminNote || '';
      }
      setNoteDrafts(drafts);
      setBrandNameDraft(data.contactOverrides.brandName || contact.brandName);
      setPhoneDraft(data.contactOverrides.phoneDisplay || contact.phoneDisplay);
      setWhatsappDraft(data.contactOverrides.whatsappRaw || contact.whatsappRaw);
      setMapsDraft(data.contactOverrides.mapsUrl || contact.mapsUrl);
      setFbDraft(data.contactOverrides.facebookUrl || contact.facebookUrl);
      setIgDraft(data.contactOverrides.instagramUrl || contact.instagramUrl);
      setTiktokDraft(data.contactOverrides.tiktokUrl || contact.tiktokUrl);
    } catch {
      flashError();
    } finally {
      setLoadingDash(false);
    }
  }, [token, apiFetch, contact, flashError]);

  useEffect(() => {
    if (token) {
      void Promise.all([fetchDashboard(), ensureCatalogLoaded()]);
    }
  }, [token, fetchDashboard, ensureCatalogLoaded]);

  const handleAuthSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAuthError('');

    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError(
        lang === 'ar'
          ? 'يرجى إدخال البريد الإلكتروني الصحيح.'
          : lang === 'fr'
            ? 'Veuillez saisir une adresse e-mail valide.'
            : 'Please enter a valid email address.',
      );
      return;
    }

    if (!passwordInput) {
      setAuthError(
        lang === 'ar'
          ? 'يرجى إدخال كلمة المرور.'
          : lang === 'fr'
            ? 'Veuillez saisir le mot de passe.'
            : 'Please enter your password.',
      );
      return;
    }

    const isSetup = Boolean(authStatus?.needsSetup);
    if (isSetup) {
      if (passwordInput.length < 6) {
        setAuthError(
          lang === 'ar'
            ? 'يجب أن تكون كلمة المرور 6 أحرف على الأقل.'
            : lang === 'fr'
              ? 'Le mot de passe doit contenir au moins 6 caractères.'
              : 'Password must be at least 6 characters.',
        );
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError(
          lang === 'ar'
            ? 'كلمتا المرور غير متطابقتين.'
            : lang === 'fr'
              ? 'Les mots de passe ne correspondent pas.'
              : 'Passwords do not match.',
        );
        return;
      }
    }

    setAuthBusy(true);
    try {
      const endpoint = isSetup ? '/api/admin/setup' : '/api/admin/login';
      const payload = isSetup
        ? { email: cleanEmail, password: passwordInput }
        : {
            email: cleanEmail,
            password: passwordInput,
            ...(requires2fa && totpLoginCode.trim() ? { totpCode: totpLoginCode.trim() } : {}),
          };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        setServerUnreachable(true);
        setServerUnreachableReason(`HTTP ${res.status} · ${ct || 'no content-type'}`);
        return;
      }

      const data = (await res.json()) as {
        token?: string;
        email?: string;
        requires2fa?: boolean;
        error?: string;
      };

      if (data.requires2fa && !data.token) {
        setRequires2fa(true);
        if (!res.ok && data.error) {
          setAuthError(data.error);
        }
        return;
      }

      if (!res.ok || !data.token) {
        if (res.status === 409) {
          await checkAuthStatus();
        }
        setAuthError(
          data.error ||
            (lang === 'ar'
              ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
              : lang === 'fr'
                ? 'E-mail ou mot de passe incorrect.'
                : 'Invalid email or password.'),
        );
        return;
      }

      const authedEmail = data.email || cleanEmail;
      setToken(data.token);
      setSessionEmail(authedEmail);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setTotpLoginCode('');
      setRequires2fa(false);
    } catch (err) {
      setServerUnreachable(true);
      setServerUnreachableReason(err instanceof Error ? err.message : 'Network error');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await apiFetch('/api/admin/logout', { method: 'POST' });
    } catch {
      // Clear local session regardless
    }
    clearSession();
    setAuthError('');
  };

  const handleOrderUpdate = async (id: string, status: OrderStatus, adminNote: string) => {
    try {
      const res = await apiFetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNote }),
      });
      if (!res.ok) {
        flashError();
        return;
      }
      flashFeedback(t.savedOk);
      await fetchDashboard();
    } catch {
      flashError();
    }
  };

  const handleOrderDelete = async (id: string) => {
    try {
      const res = await apiFetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        flashError();
        return;
      }
      flashFeedback(t.savedOk);
      await fetchDashboard();
    } catch {
      flashError();
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadErr('');
    setUploading(true);
    try {
      const res = await apiFetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'X-Upload-Filename': encodeURIComponent(file.name),
        },
        body: file,
      });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        setUploadErr(
          lang === 'ar'
            ? 'تعذر الوصول إلى نقطة الرفع (/api/admin/upload).'
            : 'Upload endpoint (/api/admin/upload) returned an unexpected response.',
        );
        return;
      }
      const data = (await res.json()) as {
        url?: string;
        kind?: 'image' | 'video';
        originalName?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setUploadErr(data.error || 'Upload failed.');
        return;
      }
      setSelectedMedia({
        url: data.url,
        kind: data.kind === 'video' ? 'video' : 'image',
        label: data.originalName || file.name,
      });
      flashFeedback(t.savedOk);
      await fetchDashboard();
    } catch {
      setUploadErr(
        lang === 'ar'
          ? 'حدث خطأ أثناء رفع الملف.'
          : lang === 'fr'
            ? 'Erreur lors de l’envoi du fichier.'
            : 'File upload failed.',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteUpload = async (filename: string) => {
    try {
      const res = await apiFetch(`/api/admin/uploads/${encodeURIComponent(filename)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        flashError();
        return;
      }
      flashFeedback(t.savedOk);
      await Promise.all([fetchDashboard(), refreshSiteState()]);
    } catch {
      flashError();
    }
  };

  const handleApplyDirectUrl = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUploadErr('');
    const trimmed = directUrlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('/uploads/') && !trimmed.startsWith('/assets/')) {
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== 'https:') {
          setUploadErr(
            lang === 'ar' ? 'يجب أن يبدأ الرابط بـ https://' : 'URL must start with https://',
          );
          return;
        }
      } catch {
        setUploadErr(lang === 'ar' ? 'الرابط غير صالح.' : 'Invalid URL format.');
        return;
      }
    }
    setSelectedMedia({
      url: trimmed,
      kind: directUrlKind,
      label: trimmed,
    });
    setDirectUrlInput('');
  };

  const handlePublishSelected = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedMedia) return;

    try {
      const endpoint =
        selectedMedia.kind === 'image' ? '/api/admin/portfolio' : '/api/admin/videos';
      const body =
        selectedMedia.kind === 'image'
          ? {
              titleAr: pubTitleAr || pubTitleFr || 'WAIL DICO',
              titleFr: pubTitleFr || pubTitleAr || 'WAIL DICO',
              brandLabel: pubBrand || 'WAIL DICO',
              category: pubCategory,
              dimensions: pubDimensions,
              shelvesCount: pubShelves,
              summaryAr: pubSummary,
              summaryFr: pubSummary,
              imageSrc: selectedMedia.url,
            }
          : {
              titleAr: pubTitleAr || pubTitleFr || 'WAIL DICO',
              titleFr: pubTitleFr || pubTitleAr || 'WAIL DICO',
              summaryAr: pubSummary,
              summaryFr: pubSummary,
              videoSrc: selectedMedia.url,
            };

      const res = await apiFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        flashError(errData.error);
        return;
      }

      setPubTitleAr('');
      setPubTitleFr('');
      setPubSummary('');
      setSelectedMedia(null);
      flashFeedback(t.savedOk);
      await Promise.all([fetchDashboard(), refreshSiteState()]);
    } catch {
      flashError();
    }
  };

  const handleTogglePortfolioVisibility = async (id: string, currentlyHidden: boolean) => {
    try {
      const res = await apiFetch(
        `/api/admin/portfolio/${encodeURIComponent(id)}/visibility`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hidden: !currentlyHidden }),
        },
      );
      if (!res.ok) {
        flashError();
        return;
      }
      await Promise.all([fetchDashboard(), refreshSiteState()]);
    } catch {
      flashError();
    }
  };

  const handleDeleteCustomPortfolio = async (id: string) => {
    try {
      const res = await apiFetch(`/api/admin/portfolio/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        flashError();
        return;
      }
      flashFeedback(t.savedOk);
      await Promise.all([fetchDashboard(), refreshSiteState()]);
    } catch {
      flashError();
    }
  };

  const handleToggleVideoVisibility = async (id: string, currentlyHidden: boolean) => {
    try {
      const res = await apiFetch(
        `/api/admin/videos/${encodeURIComponent(id)}/visibility`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hidden: !currentlyHidden }),
        },
      );
      if (!res.ok) {
        flashError();
        return;
      }
      await Promise.all([fetchDashboard(), refreshSiteState()]);
    } catch {
      flashError();
    }
  };

  const handleDeleteCustomVideo = async (id: string) => {
    try {
      const res = await apiFetch(`/api/admin/videos/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        flashError();
        return;
      }
      flashFeedback(t.savedOk);
      await Promise.all([fetchDashboard(), refreshSiteState()]);
    } catch {
      flashError();
    }
  };

  const handleSaveSettings = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/admin/contact', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: brandNameDraft.trim(),
          phoneDisplay: phoneDraft.trim(),
          whatsappRaw: whatsappDraft.replace(/\D/g, ''),
          mapsUrl: mapsDraft.trim(),
          facebookUrl: fbDraft.trim(),
          instagramUrl: igDraft.trim(),
          tiktokUrl: tiktokDraft.trim(),
        }),
      });
      if (!res.ok) {
        flashError();
        return;
      }
      flashFeedback(t.savedOk);
      await Promise.all([fetchDashboard(), refreshSiteState()]);
    } catch {
      flashError();
    }
  };

  const handleResetAnalytics = async () => {
    try {
      const res = await apiFetch('/api/admin/analytics/reset', { method: 'POST' });
      if (!res.ok) {
        flashError();
        return;
      }
      flashFeedback(t.savedOk);
      await fetchDashboard();
    } catch {
      flashError();
    }
  };

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newPassDraft.length < 6) {
      flashError(
        lang === 'ar' ? 'كلمة المرور الجديدة قصيرة جداً.' : 'New password must be >= 6 chars.',
      );
      return;
    }
    try {
      const res = await apiFetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: curPassDraft,
          newPassword: newPassDraft,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        flashError(data.error);
        return;
      }
      setCurPassDraft('');
      setNewPassDraft('');
      flashFeedback(t.savedOk);
    } catch {
      flashError();
    }
  };

  const handleStart2faSetup = async () => {
    try {
      const res = await apiFetch('/api/admin/2fa/setup', { method: 'POST' });
      const data = (await res.json().catch(() => ({}))) as {
        secret?: string;
        otpauthUri?: string;
        error?: string;
      };
      if (!res.ok || !data.secret) {
        flashError(data.error);
        return;
      }
      setPending2faSecret(data.secret);
      setPending2faUri(data.otpauthUri || '');
    } catch {
      flashError();
    }
  };

  const handleEnable2fa = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/admin/2fa/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: twoFaConfirmCode.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        backupCodes?: string[];
        error?: string;
      };
      if (!res.ok) {
        flashError(data.error);
        return;
      }
      setPending2faSecret('');
      setPending2faUri('');
      setTwoFaConfirmCode('');
      setBackupCodesOnce(data.backupCodes ?? []);
      flashFeedback(t.savedOk);
      await fetchDashboard();
    } catch {
      flashError();
    }
  };

  const handleDisable2fa = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/admin/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: twoFaDisableCode.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        flashError(data.error);
        return;
      }
      setTwoFaDisableCode('');
      setBackupCodesOnce([]);
      flashFeedback(t.savedOk);
      await fetchDashboard();
    } catch {
      flashError();
    }
  };

  const handleRotateKeys = async () => {
    try {
      const res = await apiFetch('/api/admin/rotate-keys', { method: 'POST' });
      const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        flashError(data.error);
        return;
      }
      setToken(data.token);
      flashFeedback(t.savedOk);
      await fetchDashboard();
    } catch {
      flashError();
    }
  };

  const handleCreateServerBackup = async () => {
    try {
      const res = await apiFetch('/api/admin/backups', { method: 'POST' });
      if (!res.ok) {
        flashError();
        return;
      }
      flashFeedback(t.savedOk);
      await fetchDashboard();
    } catch {
      flashError();
    }
  };

  const handleDownloadServerBackup = async (filename: string) => {
    try {
      const res = await apiFetch(`/api/admin/backups/${encodeURIComponent(filename)}`);
      if (!res.ok) {
        flashError();
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      flashError();
    }
  };

  const handleDownloadJsonBackup = () => {
    if (!dashboard) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      orders: dashboard.orders,
      customPortfolio: dashboard.customPortfolio,
      customVideos: dashboard.customVideos,
      hiddenPortfolioIds: dashboard.hiddenPortfolioIds,
      hiddenVideoIds: dashboard.hiddenVideoIds,
      contactOverrides: dashboard.contactOverrides,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wail-dico-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const dailySeries = useMemo(() => {
    const byDay = dashboard?.analytics.byDay ?? {};
    const days: { date: string; count: number }[] = [];
    for (let i = 13; i >= 0; i -= 1) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      days.push({ date: d, count: byDay[d] ?? 0 });
    }
    return days;
  }, [dashboard?.analytics.byDay]);

  const maxDailyCount = useMemo(
    () => Math.max(1, ...dailySeries.map((d) => d.count)),
    [dailySeries],
  );

  const catalogPhotos = useMemo(() => {
    const hiddenSet = new Set(dashboard?.hiddenPortfolioIds ?? []);
    const custom = (dashboard?.customPortfolio ?? []).map((c) => ({
      id: c.id,
      title: lang === 'ar' ? c.titleAr : c.titleFr,
      brand: c.brandLabel,
      imageSrc: c.imageSrc,
      isCustom: true,
      hidden: hiddenSet.has(c.id),
    }));
    const builtin = rawBuiltinPortfolio.map((b) => ({
      id: b.id,
      title: b.locales[lang]?.title ?? b.locales.fr.title,
      brand: b.brandLabel,
      imageSrc: b.imageSrc || '',
      isCustom: false,
      hidden: hiddenSet.has(b.id),
    }));
    const all = [...custom, ...builtin];
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (i) => i.title.toLowerCase().includes(q) || i.brand.toLowerCase().includes(q),
    );
  }, [dashboard, lang, catalogSearch, rawBuiltinPortfolio]);

  const catalogVideos = useMemo(() => {
    const hiddenSet = new Set(dashboard?.hiddenVideoIds ?? []);
    const custom = (dashboard?.customVideos ?? []).map((v) => ({
      id: v.id,
      title: lang === 'ar' ? v.titleAr : v.titleFr,
      videoSrc: v.videoSrc,
      isCustom: true,
      hidden: hiddenSet.has(v.id),
    }));
    const builtin = rawBuiltinVideos.map((v) => ({
      id: v.id,
      title: v.locales[lang]?.title ?? v.locales.fr.title,
      videoSrc: v.videoSrc,
      isCustom: false,
      hidden: hiddenSet.has(v.id),
    }));
    return [...custom, ...builtin];
  }, [dashboard, lang, rawBuiltinVideos]);

  // 1. Auth Gate Screen (Email + Password only, NO Google Sign-In)
  if (!token) {
    const isSetup = Boolean(authStatus?.needsSetup && !authStatus?.setupLockedInProd);
    const isLockedInProd = Boolean(authStatus?.setupLockedInProd);
    return (
      <section className="flex min-h-[78vh] items-center justify-center bg-[#070709] px-4 py-14 text-[#F5F3EE]">
        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#101015] p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-400/10 text-amber-400">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl font-semibold text-white">
                {isSetup ? t.setupTitle : t.loginTitle}
              </h1>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-zinc-400 sm:text-sm">
            {isSetup ? t.setupSubtitle : t.loginSubtitle}
          </p>

          {isLockedInProd && (
            <div className="mt-5 space-y-2 rounded-xl border border-amber-400/40 bg-amber-950/40 p-4 text-xs leading-relaxed text-amber-100">
              <div className="flex items-start gap-2 font-bold text-amber-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.setupLockedTitle}</span>
              </div>
              <p className="text-amber-100/85">{t.setupLockedHint}</p>
            </div>
          )}

          {serverUnreachable && (
            <div className="mt-5 space-y-2.5 rounded-xl border border-red-500/40 bg-red-950/50 p-4 text-xs leading-relaxed text-red-100">
              <div className="flex items-start gap-2 font-bold text-red-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.serverUnreachableTitle}</span>
              </div>
              <p className="text-red-200/80">{t.serverUnreachableHint}</p>
              {serverUnreachableReason && (
                <p dir="ltr" className="font-mono-nums text-[11px] text-red-300/80">
                  {serverUnreachableReason}
                </p>
              )}
              <button
                type="button"
                onClick={() => void checkAuthStatus()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-400/40 bg-red-500/20 px-3 py-1.5 font-bold text-white hover:bg-red-500/30"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.retryBtn}</span>
              </button>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-zinc-300"
              >
                {t.emailLabel}
              </label>
              <input
                id="admin-email"
                type="email"
                dir="ltr"
                autoComplete="username"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="name@domain.com"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-zinc-300"
              >
                {t.passwordLabel}
              </label>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete={isSetup ? 'new-password' : 'current-password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#070709] py-2.5 ps-3.5 pe-11 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 end-0 flex items-center px-3 text-zinc-400 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {isSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-semibold text-zinc-300"
                >
                  {t.confirmPasswordLabel}
                </label>
                <input
                  id="admin-password-confirm"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
            )}

            {requires2fa && !isSetup && (
              <div>
                <label
                  htmlFor="admin-totp"
                  className="block text-xs font-semibold text-amber-300"
                >
                  {t.totpLabel}
                </label>
                <input
                  id="admin-totp"
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={totpLoginCode}
                  onChange={(e) => setTotpLoginCode(e.target.value)}
                  placeholder="123456"
                  className="mt-1.5 w-full rounded-lg border border-amber-400/50 bg-[#070709] px-3.5 py-2.5 font-mono-nums text-sm tracking-widest text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
            )}

            {authStatus?.envManaged && !isSetup && (
              <p className="text-[11px] leading-relaxed text-zinc-500">
                {t.envManagedLoginHint}
              </p>
            )}

            {authError && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/40 bg-red-950/60 px-3.5 py-2 text-xs font-medium text-red-200"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy || isLockedInProd}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 text-sm font-bold text-black transition-colors hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>
                {authBusy ? t.signingInBtn : isSetup ? t.setupBtn : t.loginBtn}
              </span>
            </button>
          </form>

          <button
            type="button"
            onClick={onBackHome}
            className="mt-5 w-full text-center text-xs font-semibold text-zinc-400 hover:text-white"
          >
            {t.backBtn}
          </button>
        </div>
      </section>
    );
  }

  const filteredOrders = (dashboard?.orders ?? []).filter(
    (o) => orderFilter === 'all' || o.status === orderFilter,
  );

  // 2. Authenticated Full Admin Console
  return (
    <section className="min-h-[82vh] bg-[#070709] py-8 text-[#F5F3EE] sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Console Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div>
            <p dir="ltr" className="font-mono-nums text-xs font-semibold text-amber-400">
              {sessionEmail || 'waildico58@gmail.com'}
            </p>
            <h1 className="font-editorial mt-1 text-2xl font-semibold text-white sm:text-3xl">
              {t.consoleTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {feedbackMsg && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{feedbackMsg}</span>
              </span>
            )}
            {actionErr && (
              <span
                role="alert"
                className="inline-flex items-center gap-1.5 rounded-md border border-red-500/40 bg-red-950/60 px-2.5 py-1 text-xs font-bold text-red-200"
              >
                {actionErr}
              </span>
            )}
            <button
              type="button"
              onClick={() => void fetchDashboard()}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-[#101015] px-3.5 py-2 text-xs font-semibold text-zinc-200 whitespace-nowrap hover:border-amber-400/50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingDash ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{t.refreshBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-500/40 bg-red-600/15 px-3.5 py-2 text-xs font-bold text-red-200 whitespace-nowrap hover:bg-red-600/25"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.logoutBtn}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div role="tablist" className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
          {(
            [
              { id: 'analytics', icon: BarChart3 },
              { id: 'orders', icon: ClipboardList },
              { id: 'upload', icon: Upload },
              { id: 'catalog', icon: Layers },
              { id: 'settings', icon: Settings },
            ] as const
          ).map(({ id, icon: Icon }) => {
            const active = activeTab === id;
            const badge =
              id === 'orders' && dashboard
                ? ` (${dashboard.orders.filter((o) => o.status === 'new').length})`
                : '';
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition-colors sm:text-sm ${
                  active
                    ? 'border-amber-400 bg-amber-400 text-black'
                    : 'border-white/10 bg-[#101015] text-zinc-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {t.tabs[id]}
                  {badge}
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Analytics */}
        {activeTab === 'analytics' && dashboard && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-white/10 bg-[#101015] p-5">
                <p className="text-xs font-medium text-zinc-400">{t.kpiVisits}</p>
                <p className="font-mono-nums mt-2 text-3xl font-bold text-white">
                  {dashboard.analytics.totalVisits}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#101015] p-5">
                <p className="text-xs font-medium text-zinc-400">{t.kpiUnique}</p>
                <p className="font-mono-nums mt-2 text-3xl font-bold text-amber-400">
                  {dashboard.analytics.uniqueVisitors}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#101015] p-5">
                <p className="text-xs font-medium text-zinc-400">{t.kpiOrders}</p>
                <p className="font-mono-nums mt-2 text-3xl font-bold text-emerald-400">
                  {dashboard.orders.length}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#101015] p-5">
                <p className="text-xs font-medium text-zinc-400">{t.kpiWhatsapp}</p>
                <p className="font-mono-nums mt-2 text-3xl font-bold text-white">
                  {dashboard.analytics.whatsappClicks}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#101015] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-base font-bold text-white">{t.dailyTitle}</h2>
                <button
                  type="button"
                  onClick={() => void handleResetAnalytics()}
                  className="text-xs font-semibold text-zinc-400 hover:text-red-400"
                >
                  {t.resetStatsBtn}
                </button>
              </div>
              <div className="mt-6 flex h-36 items-end gap-2 border-b border-white/10 pb-2">
                {dailySeries.map((day) => {
                  const pct = Math.max(6, Math.round((day.count / maxDailyCount) * 100));
                  return (
                    <div
                      key={day.date}
                      title={`${day.date}: ${day.count}`}
                      className="flex flex-1 flex-col items-center justify-end gap-1.5"
                    >
                      <span className="font-mono-nums text-[10px] text-zinc-400">
                        {day.count > 0 ? day.count : ''}
                      </span>
                      <div
                        className="w-full rounded-t bg-amber-400/80 transition-all"
                        style={{ height: `${day.count > 0 ? pct : 4}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex justify-between font-mono-nums text-[10px] text-zinc-500">
                <span>{dailySeries[0]?.date}</span>
                <span>{dailySeries[dailySeries.length - 1]?.date}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-[#101015] p-5">
                <h3 className="text-xs font-bold tracking-wider text-amber-400 uppercase">
                  {t.byPageTitle}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {Object.entries(dashboard.analytics.byPage).length === 0 ? (
                    <li className="text-xs text-zinc-500">{t.noData}</li>
                  ) : (
                    Object.entries(dashboard.analytics.byPage)
                      .sort((a, b) => b[1] - a[1])
                      .map(([page, count]) => (
                        <li key={page} className="flex justify-between">
                          <span className="text-zinc-300">/{page}</span>
                          <span className="font-mono-nums font-bold text-white">{count}</span>
                        </li>
                      ))
                  )}
                </ul>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#101015] p-5">
                <h3 className="text-xs font-bold tracking-wider text-amber-400 uppercase">
                  {t.byLangTitle}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {Object.entries(dashboard.analytics.byLang).length === 0 ? (
                    <li className="text-xs text-zinc-500">{t.noData}</li>
                  ) : (
                    Object.entries(dashboard.analytics.byLang).map(([k, count]) => (
                      <li key={k} className="flex justify-between">
                        <span className="uppercase text-zinc-300">{k}</span>
                        <span className="font-mono-nums font-bold text-white">{count}</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#101015] p-5">
                <h3 className="text-xs font-bold tracking-wider text-amber-400 uppercase">
                  {t.byDeviceTitle}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {Object.entries(dashboard.analytics.byDevice).length === 0 ? (
                    <li className="text-xs text-zinc-500">{t.noData}</li>
                  ) : (
                    Object.entries(dashboard.analytics.byDevice).map(([k, count]) => (
                      <li key={k} className="flex justify-between">
                        <span className="capitalize text-zinc-300">{k}</span>
                        <span className="font-mono-nums font-bold text-white">{count}</span>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#101015] p-5">
              <h3 className="text-sm font-bold text-white">{t.recentTitle}</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-400">
                      <th className="py-2 text-start">Time</th>
                      <th className="py-2 text-start">Page</th>
                      <th className="py-2 text-start">Lang</th>
                      <th className="py-2 text-start">Device</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono-nums">
                    {dashboard.analytics.recentVisits.slice(0, 15).map((v, i) => (
                      <tr key={`${v.ts}-${i}`}>
                        <td className="py-2 text-zinc-400">
                          {new Date(v.ts).toLocaleString()}
                        </td>
                        <td className="py-2 text-amber-300">/{v.page}</td>
                        <td className="py-2 uppercase text-zinc-300">{v.lang}</td>
                        <td className="py-2 text-zinc-300">{v.device}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Orders */}
        {activeTab === 'orders' && dashboard && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'new', 'contacted', 'in_production', 'completed', 'archived'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`min-h-9 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                      orderFilter === st
                        ? 'border-amber-400 bg-amber-400 text-black'
                        : 'border-white/10 bg-[#101015] text-zinc-300'
                    }`}
                  >
                    {st === 'all' ? 'All' : t.orderStatuses[st]}
                  </button>
                ),
              )}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#101015] p-10 text-center text-sm text-zinc-400">
                {t.ordersEmpty}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-white/10 bg-[#101015] p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          <span className="font-mono-nums text-amber-400">{order.id}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-nums">
                            {new Date(order.createdAt).toLocaleString()}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{order.lang.toUpperCase()}</span>
                        </div>
                        <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                          {order.brandName}
                        </h3>
                        <p dir="ltr" className="font-mono-nums mt-0.5 text-sm text-emerald-400">
                          {order.phone}
                        </p>
                        <p className="mt-2 text-xs text-zinc-300">
                          {order.productType} · {order.shapeStyle} · {order.shelvesCount} shelves ·{' '}
                          <span className="font-semibold text-amber-300">{order.quantityTier}</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Order Status"
                          value={order.status}
                          onChange={(e) =>
                            void handleOrderUpdate(
                              order.id,
                              e.target.value as OrderStatus,
                              noteDrafts[order.id] ?? '',
                            )
                          }
                          className="min-h-9 rounded-lg border border-white/15 bg-[#070709] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          {(['new', 'contacted', 'in_production', 'completed', 'archived'] as const).map(
                            (st) => (
                              <option key={st} value={st}>
                                {t.orderStatuses[st]}
                              </option>
                            ),
                          )}
                        </select>

                        <a
                          href={`https://wa.me/${formatWhatsappPhone(order.phone)}?text=${encodeURIComponent(
                            `Bonjour ${order.brandName}, suite à votre demande chez WAIL DICO (${order.productType} - ${order.quantityTier})...`,
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-600/20 px-3 py-1.5 text-xs font-bold text-emerald-300 hover:bg-emerald-600/30"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.waReply}</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => void handleOrderDelete(order.id)}
                          aria-label={t.deleteBtn}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1.5 text-xs text-red-300 hover:bg-red-600/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={noteDrafts[order.id] ?? ''}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [order.id]: e.target.value }))
                        }
                        placeholder={t.notePlaceholder}
                        className="flex-1 rounded-lg border border-white/10 bg-[#070709] px-3 py-2 text-xs text-white placeholder:text-zinc-500"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void handleOrderUpdate(
                            order.id,
                            order.status,
                            noteDrafts[order.id] ?? '',
                          )
                        }
                        className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
                      >
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.saveBtn}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Upload & Direct HTTPS Media + Publish */}
        {activeTab === 'upload' && dashboard && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              {/* Upload / HTTPS Link Card */}
              <div className="rounded-xl border border-white/10 bg-[#101015] p-6">
                <h2 className="font-display text-lg font-bold text-white">{t.uploadTitle}</h2>
                <p className="mt-1 text-xs text-zinc-400">{t.uploadHint}</p>

                <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-amber-400/40 bg-[#070709] px-4 py-7 text-center transition-colors hover:border-amber-400">
                  <Upload className="h-7 w-7 text-amber-400" aria-hidden="true" />
                  <span className="mt-2.5 text-sm font-bold text-white">
                    {uploading ? t.uploading : t.chooseFile}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                    onChange={(e) => void handleFileUpload(e)}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>

                <form
                  onSubmit={handleApplyDirectUrl}
                  className="mt-5 space-y-3 border-t border-white/10 pt-5"
                >
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
                    <Link2 className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    <span>{t.urlOrTitle}</span>
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDirectUrlKind('image')}
                      className={`flex-1 rounded-lg border py-1.5 text-xs font-bold ${
                        directUrlKind === 'image'
                          ? 'border-amber-400 bg-amber-400 text-black'
                          : 'border-white/15 bg-[#070709] text-zinc-300'
                      }`}
                    >
                      {t.urlKindImage}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDirectUrlKind('video')}
                      className={`flex-1 rounded-lg border py-1.5 text-xs font-bold ${
                        directUrlKind === 'video'
                          ? 'border-amber-400 bg-amber-400 text-black'
                          : 'border-white/15 bg-[#070709] text-zinc-300'
                      }`}
                    >
                      {t.urlKindVideo}
                    </button>
                  </div>
                  <input
                    type="url"
                    dir="ltr"
                    value={directUrlInput}
                    onChange={(e) => setDirectUrlInput(e.target.value)}
                    placeholder="https://example.com/media.jpg"
                    className="w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-xs text-white placeholder:text-zinc-500"
                  />
                  <button
                    type="submit"
                    className="flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-amber-400/25"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.urlApplyBtn}</span>
                  </button>
                </form>

                {uploadErr && (
                  <p role="alert" className="mt-3 text-xs font-medium text-red-400">
                    {uploadErr}
                  </p>
                )}
              </div>

              {/* Publish Selected Media Form */}
              {selectedMedia && (
                <form
                  onSubmit={handlePublishSelected}
                  className="space-y-4 rounded-xl border border-amber-400/40 bg-[#101015] p-6"
                >
                  <div className="flex items-center gap-2 text-amber-400">
                    {selectedMedia.kind === 'image' ? (
                      <ImageIcon className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Film className="h-5 w-5" aria-hidden="true" />
                    )}
                    <h3 className="font-display text-base font-bold text-white">
                      {selectedMedia.kind === 'image' ? t.publishPhotoTitle : t.publishVideoTitle}
                    </h3>
                  </div>

                  <p dir="ltr" className="truncate font-mono-nums text-xs text-zinc-400">
                    {selectedMedia.url}
                  </p>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300">{t.titleAr}</label>
                    <input
                      type="text"
                      required
                      value={pubTitleAr}
                      onChange={(e) => setPubTitleAr(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300">{t.titleFr}</label>
                    <input
                      type="text"
                      value={pubTitleFr}
                      onChange={(e) => setPubTitleFr(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                    />
                  </div>

                  {selectedMedia.kind === 'image' && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300">
                            {t.brandLabel}
                          </label>
                          <input
                            type="text"
                            value={pubBrand}
                            onChange={(e) => setPubBrand(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300">
                            {t.categoryLabel}
                          </label>
                          <select
                            value={pubCategory}
                            onChange={(e) => setPubCategory(e.target.value as PortfolioCategory)}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                          >
                            <option value="food">Food / Snacks</option>
                            <option value="perfumes">Perfumes / Detergents</option>
                            <option value="pharma">Pharmacy</option>
                            <option value="automotive">Automotive / Oils</option>
                            <option value="facades">3D Facades</option>
                            <option value="exhibitions">Exhibitions</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300">
                            {t.dimensionsLabel}
                          </label>
                          <input
                            type="text"
                            value={pubDimensions}
                            onChange={(e) => setPubDimensions(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-zinc-300">
                            {t.shelvesLabel}
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={8}
                            value={pubShelves}
                            onChange={(e) => setPubShelves(Number(e.target.value))}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 font-mono-nums text-sm text-white"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300">
                      {t.summaryLabel}
                    </label>
                    <textarea
                      rows={2}
                      value={pubSummary}
                      onChange={(e) => setPubSummary(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-bold text-black hover:bg-amber-300"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>{t.publishBtn}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Uploaded Media Library */}
            <div className="rounded-xl border border-white/10 bg-[#101015] p-6 lg:col-span-7">
              <h3 className="font-display text-base font-bold text-white">
                {t.mediaLibraryTitle} ({dashboard.uploads.length})
              </h3>
              {dashboard.uploads.length === 0 ? (
                <p className="mt-4 text-xs text-zinc-500">{t.noData}</p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {dashboard.uploads.map((item) => (
                    <div
                      key={item.filename}
                      className="overflow-hidden rounded-lg border border-white/10 bg-[#070709]"
                    >
                      <div className="aspect-[16/10] w-full bg-black">
                        {item.kind === 'image' ? (
                          <img
                            src={item.url}
                            alt={item.originalName}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <video
                            src={item.url}
                            controls
                            preload="metadata"
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 p-3">
                        <p className="truncate text-xs font-medium text-zinc-200">
                          {item.originalName}
                        </p>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedMedia({
                                url: item.url,
                                kind: item.kind,
                                label: item.originalName,
                              })
                            }
                            className="rounded-md bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold text-amber-300 hover:bg-amber-400/25"
                          >
                            {t.useForPublish}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteUpload(item.filename)}
                            aria-label={t.deleteBtn}
                            className="rounded-md p-1.5 text-red-400 hover:bg-red-600/20"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: Catalog */}
        {activeTab === 'catalog' && dashboard && (
          <div className="mt-6 space-y-8">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-lg font-bold text-white">
                  {t.catalogPhotos} ({catalogPhotos.length})
                </h2>
                <input
                  type="search"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full max-w-xs rounded-lg border border-white/15 bg-[#101015] px-3.5 py-2 text-xs text-white placeholder:text-zinc-500"
                />
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {catalogPhotos.map((item) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                      item.hidden
                        ? 'border-white/5 bg-[#0a0a0d] opacity-55'
                        : 'border-white/10 bg-[#101015]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={item.imageSrc}
                        alt={item.title}
                        className="h-14 w-14 shrink-0 rounded-lg bg-black object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">{item.title}</p>
                        <p className="truncate text-[11px] text-amber-400">{item.brand}</p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleTogglePortfolioVisibility(item.id, item.hidden)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold ${
                          item.hidden
                            ? 'bg-zinc-800 text-zinc-300'
                            : 'bg-emerald-600/20 text-emerald-300'
                        }`}
                      >
                        {item.hidden ? t.hiddenLabel : t.visibleLabel}
                      </button>

                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteCustomPortfolio(item.id)}
                          aria-label={t.deleteBtn}
                          className="rounded-md p-1.5 text-red-400 hover:bg-red-600/20"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {t.catalogVideos} ({catalogVideos.length})
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                {catalogVideos.map((vid) => (
                  <div
                    key={vid.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-4 ${
                      vid.hidden
                        ? 'border-white/5 bg-[#0a0a0d] opacity-55'
                        : 'border-white/10 bg-[#101015]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">{vid.title}</p>
                      <p dir="ltr" className="truncate font-mono-nums text-[11px] text-zinc-400">
                        {vid.videoSrc}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleVideoVisibility(vid.id, vid.hidden)}
                        className={`rounded-md px-2.5 py-1 text-xs font-bold ${
                          vid.hidden
                            ? 'bg-zinc-800 text-zinc-300'
                            : 'bg-emerald-600/20 text-emerald-300'
                        }`}
                      >
                        {vid.hidden ? t.hiddenLabel : t.visibleLabel}
                      </button>
                      {vid.isCustom && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteCustomVideo(vid.id)}
                          aria-label={t.deleteBtn}
                          className="rounded-md p-1.5 text-red-400 hover:bg-red-600/20"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: Settings & Security */}
        {activeTab === 'settings' && dashboard && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Site Contact Overrides */}
            <form
              onSubmit={handleSaveSettings}
              className="space-y-4 rounded-xl border border-white/10 bg-[#101015] p-6 lg:col-span-6"
            >
              <h2 className="font-display text-lg font-bold text-white">{t.settingsTitle}</h2>

              <div>
                <label className="block text-xs font-semibold text-zinc-300">Brand Name</label>
                <input
                  type="text"
                  value={brandNameDraft}
                  onChange={(e) => setBrandNameDraft(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Phone Display
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={phoneDraft}
                    onChange={(e) => setPhoneDraft(e.target.value)}
                    placeholder="0560 29 50 48"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 font-mono-nums text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    WhatsApp Digits
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={whatsappDraft}
                    onChange={(e) => setWhatsappDraft(e.target.value)}
                    placeholder="213560295048"
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 font-mono-nums text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300">
                  Google Maps URL
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={mapsDraft}
                  onChange={(e) => setMapsDraft(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300">Facebook URL</label>
                <input
                  type="url"
                  dir="ltr"
                  value={fbDraft}
                  onChange={(e) => setFbDraft(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">
                    Instagram URL
                  </label>
                  <input
                    type="url"
                    dir="ltr"
                    value={igDraft}
                    onChange={(e) => setIgDraft(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300">TikTok URL</label>
                  <input
                    type="url"
                    dir="ltr"
                    value={tiktokDraft}
                    onChange={(e) => setTiktokDraft(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-black hover:bg-amber-300"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{t.saveSettings}</span>
              </button>
            </form>

            {/* Password, 2FA, Session Keys & Backups */}
            <div className="space-y-6 lg:col-span-6">
              <div className="space-y-5 rounded-xl border border-white/10 bg-[#101015] p-6">
                <div className="flex items-center gap-2 text-amber-400">
                  <Shield className="h-5 w-5" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-white">
                    {t.securityTitle}
                  </h2>
                </div>

                {/* Change Password or Env Notice */}
                <div className="border-t border-white/10 pt-4">
                  <h3 className="text-xs font-bold text-zinc-300 uppercase">
                    {t.changePasswordTitle}
                  </h3>
                  {dashboard.envManagedPassword ? (
                    <p className="mt-2 rounded-lg border border-amber-400/25 bg-amber-400/5 p-3 text-xs leading-relaxed text-zinc-300">
                      {t.envPasswordNotice}
                    </p>
                  ) : (
                    <form onSubmit={handleChangePassword} className="mt-3 space-y-3">
                      <input
                        type="password"
                        dir="ltr"
                        value={curPassDraft}
                        onChange={(e) => setCurPassDraft(e.target.value)}
                        placeholder={t.currentPasswordLabel}
                        className="w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="password"
                        dir="ltr"
                        value={newPassDraft}
                        onChange={(e) => setNewPassDraft(e.target.value)}
                        placeholder={t.newPasswordLabel}
                        className="w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="submit"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white/10 px-4 py-1.5 text-xs font-bold text-white hover:bg-white/20"
                      >
                        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.updatePasswordBtn}</span>
                      </button>
                    </form>
                  )}
                </div>

                {/* 2FA */}
                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-zinc-300 uppercase">{t.twoFaTitle}</h3>
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                        dashboard.security.twoFactorEnabled
                          ? 'bg-emerald-600/20 text-emerald-300'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {dashboard.security.twoFactorEnabled
                        ? t.twoFaEnabledBadge
                        : t.twoFaDisabledBadge}
                    </span>
                  </div>

                  {!dashboard.security.twoFactorEnabled ? (
                    <div className="mt-3 space-y-3">
                      {!pending2faSecret ? (
                        <button
                          type="button"
                          onClick={() => void handleStart2faSetup()}
                          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3.5 py-1.5 text-xs font-bold text-amber-300 hover:bg-amber-400/20"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.setup2faBtn}</span>
                        </button>
                      ) : (
                        <form onSubmit={handleEnable2fa} className="space-y-3">
                          <div className="rounded-lg border border-white/15 bg-[#070709] p-3 text-xs">
                            <p className="text-zinc-400">Secret Key:</p>
                            <p dir="ltr" className="mt-1 font-mono-nums font-bold text-amber-300">
                              {pending2faSecret}
                            </p>
                            {pending2faUri && (
                              <p
                                dir="ltr"
                                className="mt-1.5 truncate font-mono-nums text-[10px] text-zinc-500"
                              >
                                {pending2faUri}
                              </p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              dir="ltr"
                              inputMode="numeric"
                              value={twoFaConfirmCode}
                              onChange={(e) => setTwoFaConfirmCode(e.target.value)}
                              placeholder="6-digit code"
                              className="flex-1 rounded-lg border border-white/15 bg-[#070709] px-3 py-2 font-mono-nums text-xs text-white"
                            />
                            <button
                              type="submit"
                              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                            >
                              {t.enable2faBtn}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  ) : (
                    <form onSubmit={handleDisable2fa} className="mt-3 flex gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        inputMode="numeric"
                        value={twoFaDisableCode}
                        onChange={(e) => setTwoFaDisableCode(e.target.value)}
                        placeholder="6-digit 2FA code"
                        className="flex-1 rounded-lg border border-white/15 bg-[#070709] px-3 py-2 font-mono-nums text-xs text-white"
                      />
                      <button
                        type="submit"
                        className="rounded-lg border border-red-500/40 bg-red-600/20 px-3.5 py-2 text-xs font-bold text-red-200 hover:bg-red-600/30"
                      >
                        {t.disable2faBtn}
                      </button>
                    </form>
                  )}

                  {backupCodesOnce.length > 0 && (
                    <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-950/30 p-3">
                      <p className="text-xs font-bold text-emerald-300">2FA Backup Codes:</p>
                      <div dir="ltr" className="mt-2 grid grid-cols-3 gap-1.5 font-mono-nums text-xs text-white">
                        {backupCodesOnce.map((c) => (
                          <span key={c} className="rounded bg-black/40 px-2 py-1 text-center">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Session Key Rotation */}
                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="font-mono-nums text-xs text-zinc-400">
                    Key v{dashboard.security.keyVersion}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleRotateKeys()}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-amber-400/40"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.rotateKeysBtn}</span>
                  </button>
                </div>
              </div>

              {/* Backups */}
              <div className="space-y-4 rounded-xl border border-white/10 bg-[#101015] p-6">
                <h2 className="font-display text-base font-bold text-white">{t.backupsTitle}</h2>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => void handleCreateServerBackup()}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.createBackupBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadJsonBackup}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-bold text-zinc-200 hover:border-amber-400/50"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.downloadJsonBackupBtn}</span>
                  </button>
                </div>

                {dashboard.security.backups.length > 0 && (
                  <ul className="divide-y divide-white/5 border-t border-white/10 pt-2">
                    {dashboard.security.backups.slice(0, 6).map((bk) => (
                      <li
                        key={bk.filename}
                        className="flex items-center justify-between gap-2 py-2 text-xs"
                      >
                        <span dir="ltr" className="truncate font-mono-nums text-zinc-300">
                          {bk.filename}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDownloadServerBackup(bk.filename)}
                          className="inline-flex shrink-0 items-center gap-1 text-amber-300 hover:underline"
                        >
                          <Download className="h-3 w-3" aria-hidden="true" />
                          <span>Download</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
