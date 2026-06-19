import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { GeminiService } from '../services/gemini';
import { NotificationService } from '../services/notifications';
import { StorageService } from '../services/storage';
import { Bank, Deposit } from '../types/deposit';

type LanguageCode = 'en' | 'hi' | 'ta' | 'te' | 'kn';

interface TranslationSet {
  appSubtitle: string;
  aggregatedAssets: string;
  secureStatus: string;
  institutionAccounts: string;
  newBank: string;
  registerLedger: string;
  scanReceipt: string;
  importPhotos: string;
  overview: string;
  matured: string;
  active: string;
  issuedDate: string;
  maturityDate: string;
  yieldRate: string;
  addInstitution: string;
  bankNamePlaceholder: string;
  cancel: string;
  addAccount: string;
  verifyParameters: string;
  verifyDescription: string;
  associateAccount: string;
  trackedAmount: string;
  referenceCode: string;
  saveRecord: string;
  discard: string;
  renew: string;
  originalStartDate: string;
  maturityAmount: string;
  deleteBankTitle: string;
  deleteBankWarning: string;
  deleteBankAction: string;
  deletedSuccess: string;
}

const LOCALES: Record<LanguageCode, TranslationSet> = {
  en: {
    appSubtitle: "Assets Dashboard",
    aggregatedAssets: "Aggregated Assets",
    secureStatus: "✓ Encrypted Ledger Active",
    institutionAccounts: "Institution Accounts",
    newBank: "New Bank",
    registerLedger: "Register an account ledger above to get started.",
    scanReceipt: "Scan Receipt Picture",
    importPhotos: "Import From Photos",
    overview: "Overview",
    matured: "Matured",
    active: "Active",
    issuedDate: "Issued Date",
    maturityDate: "Maturity Date",
    yieldRate: "Yield Rate",
    addInstitution: "Add New Institution",
    bankNamePlaceholder: "e.g., SBI, HDFC, ICICI",
    cancel: "Cancel",
    addAccount: "Add Account",
    verifyParameters: "Verify Extracted Parameters",
    verifyDescription: "Review extracted data fields below before creating your local ledger. Modify fields if necessary.",
    associateAccount: "Associate to Account",
    trackedAmount: "Tracked Value Amount",
    referenceCode: "Reference Index Code",
    saveRecord: "Save Record",
    discard: "Discard",
    renew: "Renew Deposit",
    originalStartDate: "Original Start Date",
    maturityAmount: "Maturity Amount",
    deleteBankTitle: "Delete Bank",
    deleteBankWarning: "This will permanently delete this bank, all its deposit records, and cancel their reminders. This action cannot be undone.",
    deleteBankAction: "Delete Ledger",
    deletedSuccess: "Data deleted successfully."
  },
  hi: {
    appSubtitle: "संपत्ति डैशबोर्ड",
    aggregatedAssets: "कुल संपत्ति",
    secureStatus: "✓ सुरक्षित खाता सक्रिय",
    institutionAccounts: "बैंक खाते",
    newBank: "नया बैंक",
    registerLedger: "शुरू करने के लिए ऊपर एक बैंक खाता जोड़ें।",
    scanReceipt: "रसीद की फोटो स्कैन करें",
    importPhotos: "फ़ोटो से आयात करें",
    overview: "विवरण",
    matured: "परिपक्व (Matured)",
    active: "सक्रिय (Active)",
    issuedDate: "जारी तिथि",
    maturityDate: "परिपक्वता तिथि",
    yieldRate: "ब्याज दर",
    addInstitution: "नया बैंक जोड़ें",
    bankNamePlaceholder: "जैसे: SBI, HDFC, ICICI",
    cancel: "रद्द करें",
    addAccount: "खाता जोड़ें",
    verifyParameters: "विवरण की जांच करें",
    verifyDescription: "नया खाता बनाने से पहले निकाले गए डेटा फ़ील्ड की समीक्षा करें। यदि आवश्यक हो तो बदलें।",
    associateAccount: "खाते से जोड़ें",
    trackedAmount: "कुल राशि",
    referenceCode: "संदर्भ कोड / नंबर",
    saveRecord: "विवरण सहेजें",
    discard: "खारिज करें",
    renew: "नवीनीकरण",
    originalStartDate: "मूल प्रारंभ तिथि",
    maturityAmount: "परिपक्वता राशि",
    deleteBankTitle: "बैंक हटाएं",
    deleteBankWarning: "यह इस बैंक को, इसके सभी जमा विवरणों को स्थायी रूप से हटा देगा और उनके अनुस्मारक रद्द कर देगा। यह क्रिया वापस नहीं ली जा सकती।",
    deleteBankAction: "खाता हटाएं",
    deletedSuccess: "डेटा सफलतापूर्वक हटा दिया गया।"
  },
  ta: {
    appSubtitle: "சொத்துக்கள் மேலாண்மை",
    aggregatedAssets: "மொத்த சொத்துக்கள்",
    secureStatus: "✓ பாதுகாப்பான கணக்கு செயல்பாட்டில் உள்ளது",
    institutionAccounts: "வங்கி கணக்குகள்",
    newBank: "புதிய வங்கி",
    registerLedger: "தொடங்குவதற்கு மேலே ஒரு வங்கி கணக்கைச் சேர்க்கவும்.",
    scanReceipt: "ரசீதை ஸ்கேன் செய்க",
    importPhotos: "புகைப்படத்திலிருந்து பதிவேற்று",
    overview: "கண்ணோட்டம்",
    matured: "முதிர்வடைந்தது",
    active: "செயலில் உள்ளது",
    issuedDate: "வழங்கப்பட்ட தேதி",
    maturityDate: "முதிர்வு தேதி",
    yieldRate: "வட்டி விகிதம்",
    addInstitution: "புதிய வங்கியைச் சேர்க்கவும்",
    bankNamePlaceholder: "உதாரணம்: SBI, HDFC, ICICI",
    cancel: "ரத்து செய்",
    addAccount: "கணக்கைச் சேர்",
    verifyParameters: "விவரங்களை சரிபார்க்கவும்",
    verifyDescription: "சேமிப்பதற்கு முன் கீழே உள்ள தரவைச் சரிபார்த்து தேவைப்பட்டால் மாற்றவும்.",
    associateAccount: "வங்கி கணக்குடன் இணைக்கவும்",
    trackedAmount: "டெபாசிட் தொகை",
    referenceCode: "குறிப்பு எண்",
    saveRecord: "விவரங்களைச் சேமி",
    discard: "விலக்கு",
    renew: "புதுப்பி",
    originalStartDate: "அசல் தொடக்க தேதி",
    maturityAmount: "முதிர்வு தொகை",
    deleteBankTitle: "வங்கி கணக்கை நீக்கு",
    deleteBankWarning: "இது இந்த வங்கியையும் அதன் அனைத்து வைப்பு பதிவுகளையும் நிரந்தரமாக நீக்கி, அவற்றின் நினைவூட்டல்களையும் ரத்து செய்யும். இந்த செயலை மாற்ற முடியாது.",
    deleteBankAction: "கணக்கை நீக்கு",
    deletedSuccess: "விவரங்கள் வெற்றிகரமாக நீக்கப்பட்டன."
  },
  te: {
    appSubtitle: "ఆస్తుల డాష్‌బోర్డ్",
    aggregatedAssets: "మొత్తం ఆస్తులు",
    secureStatus: "✓ సురక్షిత ఖాతా సక్రియంగా ఉంది",
    institutionAccounts: "బ్యాంకు ఖాతాలు",
    newBank: "కొత్త బ్యాంకు",
    registerLedger: "ప్రారంభించడానికి పైన ఒక బ్యాంకు ఖాతాను జోడించండి.",
    scanReceipt: "రసీదును స్కాన్ చేయండి",
    importPhotos: "ఫోటోల నుండి అప్‌లోడ్ చేయి",
    overview: "అవలోకనం",
    matured: "మెచ్యూర్ అయింది",
    active: "ఆక్టివ్ గా ఉంది",
    issuedDate: "జారీ చేసిన తేదీ",
    maturityDate: "మెచ్యూరిటీ తేదీ",
    yieldRate: "వడ్డీ రేటు",
    addInstitution: "కొత్త బ్యాంకును జోడించండి",
    bankNamePlaceholder: "ఉదా: SBI, HDFC, ICICI",
    cancel: "రద్దు చేయి",
    addAccount: "ఖాతాను జోడించు",
    verifyParameters: "వివరాలను ధృవీకరించండి",
    verifyDescription: "సేవ్ చేయడానికి ముందు కింది వివరాలను తనిఖీ చేసి అవసరమైతే మార్చండి.",
    associateAccount: "బ్యాంకు ఖాతాతో అనుసంధానించండి",
    trackedAmount: "డిపాజిట్ మొత్తం",
    referenceCode: "రెఫరెన్స్ కోడ్",
    saveRecord: "వివరాలను సేవ్ చేయి",
    discard: "తిరస్కరించు",
    renew: "నవీకరించు",
    originalStartDate: "అసలు ప్రారంభ తేదీ",
    maturityAmount: "మెచ్యూరిటీ మొత్తం",
    deleteBankTitle: "బ్యాంకును తొలగించు",
    deleteBankWarning: "ఇది ఈ బ్యాంకును, దాని అన్ని డిపాజిట్ రికార్డులను శాశ్వతంగా తొలగిస్తుంది మరియు వాటి రిమైండర్‌లను రద్దు చేస్తుంది. ఈ చర్యను వెనక్కి తీసుకోలేము.",
    deleteBankAction: "ఖాతా తొలగించు",
    deletedSuccess: "డేటా విజయవంతంగా తొలగించబడింది."
  },
  kn: {
    appSubtitle: "ಆಸ್ತಿಗಳ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    aggregatedAssets: "ಒಟ್ಟು ಆಸ್ತಿಗಳು",
    secureStatus: "✓ ಸುರಕ್ಷಿತ ಖಾತೆ ಸಕ್ರಿಯವಾಗಿದೆ",
    institutionAccounts: "ಬ್ಯಾಂಕ್ ಖಾತೆಗಳು",
    newBank: "ಹೊಸ ಬ್ಯಾಂಕ್",
    registerLedger: "ಪ್ರಾರಂಭಿಸಲು ಮೇಲೆ ಬ್ಯಾಂಕ್ ಖಾತೆಯನ್ನು ಸೇರಿಸಿ.",
    scanReceipt: "ರಶೀದಿಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    importPhotos: "ಫೋಟೋಗಳಿಂದ ಅಪ್ಲೋಡ್",
    overview: "ಅವಲೋಕನ",
    matured: "ಪಕ್ವಗೊಂಡಿದೆ",
    active: "ಸಕ್ರಿಯವಾಗಿದೆ",
    issuedDate: "ನೀಡಿದ ದಿನಾಂಕ",
    maturityDate: "ಮೆಚ್ಯೂರಿಟಿ ದಿನಾಂಕ",
    yieldRate: "ಬಡ್ಡಿ ದರ",
    addInstitution: "ಹೊಸ ಬ್ಯಾಂಕ್ ಸೇರಿಸಿ",
    bankNamePlaceholder: "ಉದಾ: SBI, HDFC, ICICI",
    cancel: "ರದ್ದುಮಾಡು",
    addAccount: "ಖಾತೆಯನ್ನು ಸೇರಿಸಿ",
    verifyParameters: "ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ",
    verifyDescription: "ಉಳಿಸುವ ಮೊದಲು ಕೆಳಗಿನ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಅಗತ್ಯವಿದ್ದರೆ ಬದಲಾಯಿಸಿ.",
    associateAccount: "ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಲಿಂಕ್ ಮಾಡಿ",
    trackedAmount: "ಠೇವಣಿ ಮೊತ್ತ",
    referenceCode: "ಉಲ್ಲೇಖ ಕೋಡ್",
    saveRecord: "ವಿವರಗಳನ್ನು ಉಳಿಸಿ",
    discard: "ತಿರಸ್ಕರಿಸಿ",
    renew: "ನವೀಕರಿಸಿ",
    originalStartDate: "ಮೂಲ ಪ್ರಾರಂಭ ದಿನಾಂಕ",
    maturityAmount: "ಮೆಚ್ಯೂರಿಟಿ ಮೊತ್ತ",
    deleteBankTitle: "ಬ್ಯಾಂಕ್ ಅಳಿಸಿ",
    deleteBankWarning: "ಇದು ಈ ಬ್ಯಾಂಕ್, ಅದರ ಎಲ್ಲಾ ಠೇವಣಿ ದಾಖಲೆಗಳನ್ನು ಶಾಶ್ವತವಾಗಿ ಅಳಿಸುತ್ತದೆ ಮತ್ತು ಅವುಗಳ ಜ್ಞಾಪನೆಗಳನ್ನು ರದ್ದುಗೊಳಿಸುತ್ತದೆ. ಈ ಕ್ರಿಯೆಯನ್ನು ಹಿಂತಿರುಗಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ.",
    deleteBankAction: "ಖಾತೆ ಅಳಿಸಿ",
    deletedSuccess: "ಮಾಹಿತಿ ಯಶಸ್ವಿಯಾಗಿ ಅಳಿಸಲಾಗಿದೆ."
  }
};

const BANK_COLORS = ['#4F46E5', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

const LANGUAGES_SUPPORTED: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
];

export default function DashboardScreen() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [selectedBankId, setSelectedBankId] = useState<string | null>(null);
  const [currentLang, setCurrentLang] = useState<LanguageCode>('en');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  // Interface configurations
  const [isAddBankOpen, setIsAddBankOpen] = useState(false);
  const [newBankName, setNewBankName] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [previewDeposit, setPreviewDeposit] = useState<Partial<Deposit> | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedDepositDetails, setSelectedDepositDetails] = useState<Deposit | null>(null);
  const [customBankName, setCustomBankName] = useState('');

  useEffect(() => {
    loadAppState();
    NotificationService.requestPermissions();
  }, []);

  const loadAppState = async () => {
    const storedBanks = await StorageService.getBanks();
    const storedDeposits = await StorageService.getDeposits();
    const storedLang = await StorageService.getLanguage();
    const storedCurrency = await StorageService.getCurrency();

    setBanks(storedBanks);
    setDeposits(storedDeposits);
    if (storedLang) setCurrentLang(storedLang as LanguageCode);
    if (storedCurrency) setCurrency(storedCurrency);
  };

  const handleLanguageChange = async (lang: LanguageCode) => {
    setCurrentLang(lang);
    await StorageService.saveLanguage(lang);
  };

  const toggleCurrencyFormat = async () => {
    const nextCurrency = currency === 'INR' ? 'USD' : 'INR';
    setCurrency(nextCurrency);
    await StorageService.saveCurrency(nextCurrency);
  };

  const getCurrencySymbol = () => {
    return currency === 'INR' ? '₹' : '$';
  };

  const formatCurrency = (value: number, maximumDigits = 2) => {
    const locale = currency === 'INR' ? 'en-IN' : 'en-US';
    return value.toLocaleString(locale, {
      minimumFractionDigits: maximumDigits === 0 ? 0 : 2,
      maximumFractionDigits: maximumDigits,
    });
  };

  const handleAddBank = async () => {
    if (!newBankName.trim()) return;
    const newBank: Bank = {
      id: Date.now().toString(),
      name: newBankName.trim(),
      logoColor: BANK_COLORS[banks.length % BANK_COLORS.length],
    };
    const updated = [...banks, newBank];
    setBanks(updated);
    await StorageService.saveBanks(updated);
    setNewBankName('');
    setIsAddBankOpen(false);
  };

  const handleClearBank = async (bankId: string, bankName: string) => {
    Alert.alert(
      `${text.deleteBankTitle} (${bankName})?`,
      text.deleteBankWarning,
      [
        { text: text.cancel, style: "cancel" },
        {
          text: text.deleteBankAction,
          style: "destructive",
          onPress: async () => {
            const bankDepositsToClear = deposits.filter(d => d.bankId === bankId);

            for (const dep of bankDepositsToClear) {
              await NotificationService.cancelReminders(dep.notificationIds);
            }

            const remainingDeposits = deposits.filter(d => d.bankId !== bankId);
            setDeposits(remainingDeposits);
            await StorageService.saveDeposits(remainingDeposits);

            const remainingBanks = banks.filter(b => b.id !== bankId);
            setBanks(remainingBanks);
            await StorageService.saveBanks(remainingBanks);

            Alert.alert(text.deleteBankTitle, text.deletedSuccess);
          }
        }
      ]
    );
  };

  const executeOcrReceiptScan = async (origin: 'camera' | 'library', existingToRenew?: Deposit) => {
    try {
      const isCamera = origin === 'camera';
      const permission = isCamera 
        ? await ImagePicker.requestCameraPermissionsAsync() 
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert("Permission Required", "This application requires permissions to capture and process physical files.");
        return;
      }

      const captureOptions = { base64: true, quality: 0.8 };
      const pickerResult = isCamera
        ? await ImagePicker.launchCameraAsync(captureOptions)
        : await ImagePicker.launchImageLibraryAsync({ ...captureOptions, mediaTypes: ['images'] });

      if (pickerResult.canceled || !pickerResult.assets?.[0]) return;

      const asset = pickerResult.assets[0];
      if (!asset.base64) {
        throw new Error("Local document binary conversion failed.");
      }

      setIsScanning(true);

      const parsed = await GeminiService.parseReceipt(
        asset.base64,
        asset.mimeType || 'image/jpeg'
      );

      const normalizeName = (name: string) => {
        return name
          .toLowerCase()
          .replace(/\s+/g, '')
          .replace(/bank/g, '')
          .replace(/limited/g, '')
          .replace(/ltd/g, '')
          .replace(/[^a-z0-9]/g, '');
      };

      const extractedName = parsed.bankName || "Unknown Bank";
      const parsedNormalized = normalizeName(extractedName);

      const matchedBank = banks.find(b => {
        const existingNormalized = normalizeName(b.name);
        return existingNormalized.includes(parsedNormalized) || parsedNormalized.includes(existingNormalized);
      });

      if (existingToRenew) {
        setPreviewDeposit({
          id: existingToRenew.id,
          bankId: existingToRenew.bankId,
          amount: parsed.amount ?? existingToRenew.amount,
          interestRate: parsed.interestRate ?? existingToRenew.interestRate,
          receiptDate: parsed.receiptDate ?? new Date().toISOString().split('T')[0],
          originalStartDate: existingToRenew.originalStartDate || existingToRenew.receiptDate,
          expiryDate: parsed.expiryDate ?? existingToRenew.expiryDate,
          maturityAmount: parsed.maturityAmount ?? (existingToRenew.maturityAmount || 0),
          referenceNumber: existingToRenew.referenceNumber,
          scannedImageUri: asset.uri,
        });
        setCustomBankName("");
      } else {
        if (matchedBank) {
          setPreviewDeposit({
            bankId: matchedBank.id,
            amount: parsed.amount || 0,
            interestRate: parsed.interestRate || 0,
            receiptDate: parsed.receiptDate || new Date().toISOString().split('T')[0],
            originalStartDate: parsed.receiptDate || new Date().toISOString().split('T')[0],
            expiryDate: parsed.expiryDate || '',
            maturityAmount: parsed.maturityAmount || 0,
            referenceNumber: Math.floor(100000 + Math.random() * 900000).toString(),
            scannedImageUri: asset.uri,
          });
          setCustomBankName("");
        } else {
          setPreviewDeposit({
            bankId: 'NEW_BANK',
            amount: parsed.amount || 0,
            interestRate: parsed.interestRate || 0,
            receiptDate: parsed.receiptDate || new Date().toISOString().split('T')[0],
            originalStartDate: parsed.receiptDate || new Date().toISOString().split('T')[0],
            expiryDate: parsed.expiryDate || '',
            maturityAmount: parsed.maturityAmount || 0,
            referenceNumber: Math.floor(100000 + Math.random() * 900000).toString(),
            scannedImageUri: asset.uri,
          });
          setCustomBankName(extractedName);
        }
      }

      setIsPreviewOpen(true);
    } catch (err: any) {
      console.error(err);
      Alert.alert("Parsing Failed", err.message || "The receipt analysis failed. Verify image clarity and your API key configuration.");
    } finally {
      setIsScanning(false);
    }
  };

  const promptRenewalSource = (deposit: Deposit) => {
    setSelectedDepositDetails(null);

    Alert.alert(
      text.renew,
      "Choose a document source",
      [
        {
          text: "Take Photo",
          onPress: () => executeOcrReceiptScan('camera', deposit)
        },
        {
          text: "Import From Gallery",
          onPress: () => executeOcrReceiptScan('library', deposit)
        },
        {
          text: text.cancel,
          style: "cancel"
        }
      ]
    );
  };

  const promptNewDepositSource = () => {
    Alert.alert(
      text.scanReceipt,
      "Choose a document source",
      [
        {
          text: "Take Photo",
          onPress: () => executeOcrReceiptScan('camera')
        },
        {
          text: "Import From Gallery",
          onPress: () => executeOcrReceiptScan('library')
        },
        {
          text: text.cancel,
          style: "cancel"
        }
      ]
    );
  };

  const handleSaveScannedDeposit = async () => {
    if (!previewDeposit || !previewDeposit.bankId) return;

    let updatedDeposits = [...deposits];
    let targetBankId = previewDeposit.bankId;

    if (targetBankId === 'NEW_BANK' && customBankName.trim() !== '') {
      const newBank: Bank = {
        id: Date.now().toString(),
        name: customBankName.trim(),
        logoColor: BANK_COLORS[banks.length % BANK_COLORS.length],
      };
      const updatedBanks = [...banks, newBank];
      setBanks(updatedBanks);
      await StorageService.saveBanks(updatedBanks);
      targetBankId = newBank.id;
    }

    const bankName = banks.find(b => b.id === targetBankId)?.name || customBankName || 'Linked Bank';

    if (previewDeposit.id) {
      const original = deposits.find(d => d.id === previewDeposit.id);
      if (original) {
        await NotificationService.cancelReminders(original.notificationIds);
      }

      const updatedDeposit: Deposit = {
        id: previewDeposit.id,
        bankId: targetBankId,
        amount: Number(previewDeposit.amount) || 0,
        interestRate: Number(previewDeposit.interestRate) || 0,
        receiptDate: previewDeposit.receiptDate || new Date().toISOString().split('T')[0],
        originalStartDate: previewDeposit.originalStartDate || original?.originalStartDate || original?.receiptDate || new Date().toISOString().split('T')[0],
        expiryDate: previewDeposit.expiryDate || '',
        maturityAmount: Number(previewDeposit.maturityAmount) || undefined,
        referenceNumber: previewDeposit.referenceNumber || '',
        scannedImageUri: previewDeposit.scannedImageUri || original?.scannedImageUri,
        notificationIds: [],
        isRenewed: true,
      };

      const newAlarmIds = await NotificationService.scheduleReminders(updatedDeposit, bankName);
      updatedDeposit.notificationIds = newAlarmIds;

      updatedDeposits = deposits.map(d => d.id === previewDeposit.id ? updatedDeposit : d);
      setSelectedDepositDetails(updatedDeposit);
    } else {
      const finalDeposit: Deposit = {
        id: Date.now().toString(),
        bankId: targetBankId,
        amount: Number(previewDeposit.amount) || 0,
        interestRate: Number(previewDeposit.interestRate) || 0,
        receiptDate: previewDeposit.receiptDate || new Date().toISOString().split('T')[0],
        originalStartDate: previewDeposit.receiptDate || new Date().toISOString().split('T')[0],
        expiryDate: previewDeposit.expiryDate || '',
        maturityAmount: Number(previewDeposit.maturityAmount) || undefined,
        referenceNumber: previewDeposit.referenceNumber || '',
        scannedImageUri: previewDeposit.scannedImageUri,
        notificationIds: [],
      };

      const alarmIds = await NotificationService.scheduleReminders(finalDeposit, bankName);
      finalDeposit.notificationIds = alarmIds;

      updatedDeposits.push(finalDeposit);
    }

    setDeposits(updatedDeposits);
    await StorageService.saveDeposits(updatedDeposits);

    setIsPreviewOpen(false);
    setPreviewDeposit(null);
  };

  const handleClearDeposit = async (id: string) => {
    Alert.alert(
      "Remove Deposit Entry",
      "This action removes tracking data and clears associated background notification events.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            const item = deposits.find(d => d.id === id);
            if (item) {
              await NotificationService.cancelReminders(item.notificationIds);
            }
            const updated = deposits.filter(d => d.id !== id);
            setDeposits(updated);
            await StorageService.saveDeposits(updated);
            setSelectedDepositDetails(null);
          }
        }
      ]
    );
  };

  const activeBank = banks.find(b => b.id === selectedBankId);
  const activeBankDeposits = deposits.filter(d => d.bankId === selectedBankId);
  const globalLiquidAssets = deposits.reduce((sum, d) => sum + d.amount, 0);

  const calculateLifespanProgress = (startStr: string, endStr: string) => {
    const begin = new Date(startStr).getTime();
    const end = new Date(endStr).getTime();
    const current = new Date().getTime();
    if (isNaN(begin) || isNaN(end)) return 0;
    if (current >= end) return 1;
    if (current <= begin) return 0;
    return (current - begin) / (end - begin);
  };

  const isAlreadyMatured = (dateStr: string) => {
    const expiry = new Date(dateStr);
    const today = new Date();
    today.setHours(0,0,0,0);
    return expiry < today;
  };

  const text = LOCALES[currentLang];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* Primary Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appTitle}>DepositDesk</Text>
          <Text style={styles.appSubtitle}>{text.appSubtitle}</Text>
        </View>
      </View>

      {/* Horizontal Language Selection bar */}
      <View style={styles.languageSelectorBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.languageSelectorContent}>
          {LANGUAGES_SUPPORTED.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.languageChip,
                currentLang === lang.code && styles.languageChipActive
              ]}
              onPress={() => handleLanguageChange(lang.code)}
            >
              <Text style={[
                styles.languageChipText,
                currentLang === lang.code && styles.languageChipTextActive
              ]}>
                {lang.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {!selectedBankId ? (
        /* Base Hub View */
        <ScrollView style={styles.contentView} contentContainerStyle={styles.bottomSpacer}>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewLabel}>{text.aggregatedAssets}</Text>
            <Text style={styles.overviewValue}>
              {getCurrencySymbol()}{formatCurrency(globalLiquidAssets)}
            </Text>
            <View style={styles.secureStatusBadge}>
              <Text style={styles.secureStatusText}>{text.secureStatus}</Text>
            </View>
          </View>

          <View style={styles.listSectionHeader}>
            <Text style={styles.listSectionTitle}>{text.institutionAccounts}</Text>
            <TouchableOpacity style={styles.addBankChip} onPress={() => setIsAddBankOpen(true)}>
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.addBankChipText}>{text.newBank}</Text>
            </TouchableOpacity>
          </View>

          {banks.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="briefcase-outline" size={48} color="#3F3F46" />
              <Text style={styles.emptyText}>{text.registerLedger}</Text>
            </View>
          ) : (
            <View style={styles.gridContainer}>
              {banks.map((b) => {
                const totalInBank = deposits.filter(d => d.bankId === b.id).reduce((sum, d) => sum + d.amount, 0);
                return (
                  <TouchableOpacity 
                    key={b.id} 
                    style={[styles.bankCard, { borderLeftColor: b.logoColor }]} 
                    onPress={() => setSelectedBankId(b.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.bankCardTopRow}>
                      <View style={[styles.bankVisualCircle, { backgroundColor: b.logoColor }]}>
                        <Text style={styles.bankVisualText}>{b.name.charAt(0).toUpperCase()}</Text>
                      </View>
                      
                      <TouchableOpacity 
                        style={styles.inlineTrashBtn}
                        onPress={() => handleClearBank(b.id, b.name)}
                        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                      >
                        <Ionicons name="trash-outline" size={15} color="#EF4444" />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.bankCardTitle} numberOfLines={1}>{b.name}</Text>
                    <Text style={styles.bankCardAmount}>{getCurrencySymbol()}{formatCurrency(totalInBank, 0)}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </ScrollView>
      ) : (
        /* Selected Institution View */
        <View style={styles.dashboardContainer}>
          <View style={styles.dashboardSubheader}>
            <TouchableOpacity style={styles.returnBtn} onPress={() => setSelectedBankId(null)}>
              <Ionicons name="chevron-back" size={18} color="#A1A1AA" />
              <Text style={styles.returnBtnText}>{text.overview}</Text>
            </TouchableOpacity>
            <Text style={styles.activeBankTitle}>{activeBank?.name}</Text>
          </View>

          <ScrollView style={styles.contentView} contentContainerStyle={styles.bottomSpacer}>
            {activeBankDeposits.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="document-text-outline" size={48} color="#3F3F46" />
                <Text style={styles.emptyText}>{text.registerLedger}</Text>
              </View>
            ) : (
              activeBankDeposits.map((item) => {
                const progress = calculateLifespanProgress(item.receiptDate, item.expiryDate);
                const matured = isAlreadyMatured(item.expiryDate);

                return (
                  <TouchableOpacity 
                    key={item.id} 
                    style={styles.receiptCard}
                    onPress={() => setSelectedDepositDetails(item)}
                  >
                    <View style={styles.receiptCardHeader}>
                      <View>
                        <Text style={styles.receiptCardSum}>
                          {getCurrencySymbol()}{formatCurrency(item.amount)}
                        </Text>
                        <Text style={styles.receiptCardSubtitle}>Ref: {item.referenceNumber || 'N/A'}</Text>
                      </View>
                      <View style={[styles.statusTag, matured ? styles.statusTagMatured : styles.statusTagActive]}>
                        <Text style={matured ? styles.statusTextMatured : styles.statusTextActive}>
                          {matured ? text.matured : text.active}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.ratioBarContainer}>
                      <View style={[styles.ratioBarFill, { width: `${progress * 100}%` }]} />
                    </View>

                    <View style={styles.timeframesRow}>
                      <View>
                        <Text style={styles.timeframeLabel}>{text.issuedDate}</Text>
                        <Text style={styles.timeframeDate}>{item.receiptDate}</Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.timeframeLabel}>{text.maturityDate}</Text>
                        <Text style={styles.timeframeDate}>{item.expiryDate}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>
      )}

      {/* Global Floating Currency Toggle (Floating Bottom-Left) */}
      <TouchableOpacity 
        style={styles.floatingCurrencyBtn} 
        onPress={toggleCurrencyFormat}
      >
        <Text style={styles.floatingCurrencyBtnText}>{currency === 'INR' ? '₹ ⇄ $' : '$ ⇄ ₹'}</Text>
      </TouchableOpacity>

      {/* Main Home-Screen Only Floating Scanner Trigger (Floating Bottom-Right) */}
      {!selectedBankId && (
        <TouchableOpacity 
          style={styles.floatingCameraBtn} 
          onPress={promptNewDepositSource}
        >
          <Ionicons name="camera" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      {/* Detail Slide-up Sheet Modal */}
      <Modal visible={!!selectedDepositDetails} animationType="slide" transparent>
        <View style={styles.dimBackground}>
          <View style={styles.slideSheetBody}>
            <View style={styles.slideSheetTopRow}>
              <Text style={styles.modalHeading}>Deposit Summary</Text>
              <TouchableOpacity onPress={() => setSelectedDepositDetails(null)}>
                <Ionicons name="close" size={24} color="#A1A1AA" />
              </TouchableOpacity>
            </View>

            {selectedDepositDetails && (
              <ScrollView contentContainerStyle={styles.slideSheetScrollContent}>
                <View style={styles.detailCard}>
                  <Text style={styles.detailCardLabel}>{text.aggregatedAssets}</Text>
                  <Text style={styles.detailCardValue}>
                    {getCurrencySymbol()}{formatCurrency(selectedDepositDetails.amount)}
                  </Text>
                  {selectedDepositDetails.isRenewed && (
                    <View style={styles.renewedTagBadge}>
                      <Ionicons name="repeat" size={14} color="#818CF8" style={{ marginRight: 4 }} />
                      <Text style={styles.renewedTagText}>Auto-Renewed / Rolled Over</Text>
                    </View>
                  )}
                </View>

                <View style={styles.divider} />

                {/* Grid layout parameter matrix */}
                <View style={styles.detailRow}>
                  <View style={styles.detailCol}>
                    <Text style={styles.metaLabel}>{text.yieldRate}</Text>
                    <Text style={styles.metaValue}>{selectedDepositDetails.interestRate}% APY</Text>
                  </View>
                  <View style={styles.detailCol}>
                    <Text style={styles.metaLabel}>{text.maturityAmount}</Text>
                    <Text style={styles.metaValue}>
                      {selectedDepositDetails.maturityAmount 
                        ? `${getCurrencySymbol()}${formatCurrency(selectedDepositDetails.maturityAmount)}` 
                        : '--'}
                    </Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailCol}>
                    <Text style={styles.metaLabel}>{text.originalStartDate}</Text>
                    <Text style={styles.metaValue}>{selectedDepositDetails.originalStartDate || selectedDepositDetails.receiptDate}</Text>
                  </View>
                  <View style={styles.detailCol}>
                    <Text style={styles.metaLabel}>{text.issuedDate} (Last Renewal)</Text>
                    <Text style={styles.metaValue}>{selectedDepositDetails.receiptDate}</Text>
                  </View>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailCol}>
                    <Text style={styles.metaLabel}>{text.maturityDate}</Text>
                    <Text style={styles.metaValue}>{selectedDepositDetails.expiryDate}</Text>
                  </View>
                  <View style={styles.detailCol}>
                    <Text style={styles.metaLabel}>{text.referenceCode}</Text>
                    <Text style={styles.metaValue}>{selectedDepositDetails.referenceNumber}</Text>
                  </View>
                </View>

                <View style={styles.actionGrid}>
                  {/* Dynamic select prompt trigger replacing direct camera initiation */}
                  <TouchableOpacity 
                    style={styles.sheetRenewalBtn}
                    onPress={() => promptRenewalSource(selectedDepositDetails)}
                  >
                    <Ionicons name="refresh" size={18} color="#FFFFFF" />
                    <Text style={styles.sheetRenewalBtnText}>{text.renew}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.sheetDeleteBtn}
                    onPress={() => handleClearDeposit(selectedDepositDetails.id)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    <Text style={styles.sheetDeleteBtnText}>Delete Record</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Bank Ledger Addition Modal */}
      <Modal visible={isAddBankOpen} animationType="fade" transparent>
        <View style={styles.dimBackground}>
          <View style={styles.modalBody}>
            <Text style={styles.modalHeading}>{text.addInstitution}</Text>
            <TextInput
              style={styles.fieldInput}
              value={newBankName}
              onChangeText={setNewBankName}
              placeholder={text.bankNamePlaceholder}
              placeholderTextColor="#52525B"
              autoFocus
            />
            <View style={styles.formRowButtons}>
              <TouchableOpacity style={styles.cancelAction} onPress={() => setIsAddBankOpen(false)}>
                <Text style={styles.cancelActionText}>{text.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmAction} onPress={handleAddBank}>
                <Text style={styles.confirmActionText}>{text.addAccount}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Live AI Scanner Screen */}
      {isScanning && (
        <View style={styles.spinnerBackdrop}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.spinnerText}>Parsing receipt terms...</Text>
          <Text style={styles.spinnerSubtext}>Compiling updated financial values and dates</Text>
        </View>
      )}

      {/* Audit Preview Sheet */}
      <Modal visible={isPreviewOpen} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.dimBackground}>
          <ScrollView contentContainerStyle={styles.auditScrollView}>
            <View style={styles.auditSheetBody}>
              <Text style={styles.modalHeading}>{text.verifyParameters}</Text>
              <Text style={styles.modalInfo}>{text.verifyDescription}</Text>

              <Text style={styles.inputLabel}>{text.associateAccount}</Text>
              <View style={styles.chipCollection}>
                {/* Highlight dynamic bank creator chip */}
                {customBankName !== '' && (
                  <TouchableOpacity
                    style={[
                      styles.bankSelectionChip,
                      previewDeposit?.bankId === 'NEW_BANK' && { backgroundColor: '#6366F1', borderColor: '#818CF8' }
                    ]}
                    onPress={() => setPreviewDeposit(prev => prev ? { ...prev, bankId: 'NEW_BANK' } : null)}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons 
                        name="add-circle-outline" 
                        size={14} 
                        color={previewDeposit?.bankId === 'NEW_BANK' ? '#FFFFFF' : '#A1A1AA'} 
                        style={{ marginRight: 4 }} 
                      />
                      <Text style={styles.bankSelectionChipText}>Create "{customBankName}"</Text>
                    </View>
                  </TouchableOpacity>
                )}

                {banks.map((b) => (
                  <TouchableOpacity
                    key={b.id}
                    style={[
                      styles.bankSelectionChip,
                      previewDeposit?.bankId === b.id && { backgroundColor: b.logoColor, borderColor: b.logoColor }
                    ]}
                    onPress={() => {
                      setPreviewDeposit(prev => prev ? { ...prev, bankId: b.id } : null);
                      setCustomBankName("");
                    }}
                  >
                    <Text style={styles.bankSelectionChipText}>{b.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>{text.trackedAmount} ({getCurrencySymbol()})</Text>
              <TextInput
                style={styles.fieldInput}
                keyboardType="numeric"
                value={previewDeposit?.amount?.toString()}
                onChangeText={(v) => setPreviewDeposit(prev => prev ? { ...prev, amount: Number(v) || 0 } : null)}
              />

              <Text style={styles.inputLabel}>{text.yieldRate} (APY %)</Text>
              <TextInput
                style={styles.fieldInput}
                keyboardType="numeric"
                value={previewDeposit?.interestRate?.toString()}
                onChangeText={(v) => setPreviewDeposit(prev => prev ? { ...prev, interestRate: Number(v) || 0 } : null)}
              />

              <Text style={styles.inputLabel}>{text.maturityAmount} ({getCurrencySymbol()})</Text>
              <TextInput
                style={styles.fieldInput}
                keyboardType="numeric"
                value={previewDeposit?.maturityAmount?.toString()}
                onChangeText={(v) => setPreviewDeposit(prev => prev ? { ...prev, maturityAmount: Number(v) || 0 } : null)}
              />

              <Text style={styles.inputLabel}>{text.issuedDate} (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.fieldInput}
                value={previewDeposit?.receiptDate}
                onChangeText={(v) => setPreviewDeposit(prev => prev ? { ...prev, receiptDate: v } : null)}
              />

              <Text style={styles.inputLabel}>{text.maturityDate} (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.fieldInput}
                value={previewDeposit?.expiryDate}
                onChangeText={(v) => setPreviewDeposit(prev => prev ? { ...prev, expiryDate: v } : null)}
              />

              <Text style={styles.inputLabel}>{text.referenceCode}</Text>
              <TextInput
                style={styles.fieldInput}
                value={previewDeposit?.referenceNumber}
                onChangeText={(v) => setPreviewDeposit(prev => prev ? { ...prev, referenceNumber: v } : null)}
              />

              <View style={formRowButtonsStyle()}>
                <TouchableOpacity style={styles.cancelAction} onPress={() => { setIsPreviewOpen(false); setPreviewDeposit(null); }}>
                  <Text style={styles.cancelActionText}>{text.discard}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.confirmAction, !previewDeposit?.bankId && styles.disabledBtnAction]}
                  disabled={!previewDeposit?.bankId}
                  onPress={handleSaveScannedDeposit}
                >
                  <Text style={styles.confirmActionText}>{text.saveRecord}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const formRowButtonsStyle = () => {
  return styles.formRowButtons;
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#09090B',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 24 : 32,
    paddingBottom: 16,
    backgroundColor: '#09090B',
  },
  appTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#F4F4F5',
    letterSpacing: -0.5,
  },
  appSubtitle: {
    fontSize: 12,
    color: '#71717A',
    fontWeight: '500',
    marginTop: 2,
  },
  languageSelectorBar: {
    borderBottomWidth: 1,
    borderBottomColor: '#18181B',
    backgroundColor: '#09090B',
    paddingVertical: 12,
  },
  languageSelectorContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  languageChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: '#18181B',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  languageChipActive: {
    backgroundColor: '#6366F1',
    borderColor: '#818CF8',
  },
  languageChipText: {
    color: '#A1A1AA',
    fontSize: 13,
    fontWeight: '600',
  },
  languageChipTextActive: {
    color: '#FFFFFF',
  },
  contentView: {
    flex: 1,
  },
  bottomSpacer: {
    padding: 20,
    paddingBottom: 40,
  },
  overviewCard: {
    backgroundColor: '#18181B',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#27272A',
    marginBottom: 28,
  },
  overviewLabel: {
    fontSize: 11,
    color: '#71717A',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  overviewValue: {
    color: '#F4F4F5',
    fontSize: 34,
    fontWeight: '900',
    marginVertical: 10,
    letterSpacing: -1,
  },
  secureStatusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  secureStatusText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '600',
  },
  listSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  listSectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F4F4F5',
    letterSpacing: -0.2,
  },
  addBankChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  addBankChipText: {
    color: '#F4F4F5',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    color: '#52525B',
    textAlign: 'center',
    fontSize: 13,
    marginTop: 12,
    lineHeight: 20,
    maxWidth: '80%',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bankCard: {
    width: (width - 52) / 2,
    backgroundColor: '#18181B',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  bankCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  bankVisualCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankVisualText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  inlineTrashBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankCardTitle: {
    color: '#F4F4F5',
    fontWeight: '600',
    fontSize: 14,
    marginBottom: 4,
  },
  bankCardAmount: {
    color: '#71717A',
    fontSize: 15,
    fontWeight: '700',
  },
  dashboardContainer: {
    flex: 1,
  },
  dashboardSubheader: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#18181B',
    backgroundColor: '#09090B',
  },
  returnBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    marginLeft: -4,
  },
  returnBtnText: {
    color: '#A1A1AA',
    fontSize: 12,
    fontWeight: '600',
  },
  activeBankTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#F4F4F5',
    letterSpacing: -0.5,
  },
  receiptCard: {
    backgroundColor: '#18181B',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#27272A',
  },
  receiptCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  receiptCardSum: {
    color: '#F4F4F5',
    fontSize: 20,
    fontWeight: '800',
  },
  receiptCardSubtitle: {
    color: '#71717A',
    fontSize: 11,
    marginTop: 2,
  },
  statusTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  statusTagActive: {
    backgroundColor: 'rgba(52, 211, 153, 0.08)',
  },
  statusTextActive: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '700',
  },
  statusTagMatured: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
  },
  statusTextMatured: {
    color: '#F87171',
    fontSize: 11,
    fontWeight: '700',
  },
  ratioBarContainer: {
    height: 4,
    backgroundColor: '#27272A',
    borderRadius: 2,
    marginBottom: 14,
    overflow: 'hidden',
  },
  ratioBarFill: {
    height: '100%',
    backgroundColor: '#6366F1',
  },
  timeframesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeframeLabel: {
    color: '#71717A',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  timeframeDate: {
    color: '#E4E4E7',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  bottomControlShelf: {
    padding: 20,
    backgroundColor: '#09090B',
  },
  captureActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  captureActionBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
    marginLeft: 8,
  },
  alternativeTriggerBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  alternativeTriggerBtnText: {
    color: '#71717A',
    fontSize: 13,
    fontWeight: '600',
  },
  floatingCurrencyBtn: {
    position: 'absolute',
    left: 20,
    bottom: 30,
    width: 68,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 4.65,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#27272A',
    zIndex: 999,
  },
  floatingCurrencyBtnText: {
    color: '#F4F4F5',
    fontWeight: '700',
    fontSize: 12,
  },
  floatingCameraBtn: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 4.65,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#818CF8',
    zIndex: 999,
  },
  dimBackground: {
    flex: 1,
    backgroundColor: 'rgba(9, 9, 11, 0.9)',
    justifyContent: 'flex-end',
  },
  slideSheetBody: {
    backgroundColor: '#18181B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: '#27272A',
    maxHeight: '85%',
    padding: 24,
  },
  slideSheetTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  slideSheetScrollContent: {
    paddingBottom: 40,
  },
  detailCard: {
    backgroundColor: '#27272A',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  detailCardLabel: {
    color: '#A1A1AA',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '600',
  },
  detailCardValue: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF',
    marginVertical: 8,
    letterSpacing: -0.5,
  },
  renewedTagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    marginTop: 6,
  },
  renewedTagText: {
    color: '#818CF8',
    fontSize: 11,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#27272A',
    marginVertical: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  detailCol: {
    flex: 1,
  },
  metaLabel: {
    color: '#71717A',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontWeight: '600',
  },
  metaValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#E4E4E7',
    marginTop: 4,
  },
  actionGrid: {
    marginTop: 24,
    gap: 12,
  },
  sheetRenewalBtn: {
    flexDirection: 'row',
    backgroundColor: '#6366F1',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#818CF8',
  },
  sheetRenewalBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
    marginLeft: 8,
  },
  sheetDeleteBtn: {
    flexDirection: 'row',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  sheetDeleteBtnText: {
    color: '#EF4444',
    fontWeight: '700',
    fontSize: 15,
    marginLeft: 8,
  },
  modalBody: {
    backgroundColor: '#18181B',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#27272A',
    margin: 20,
    marginBottom: 'auto',
    marginTop: 'auto',
  },
  modalHeading: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F4F4F5',
    letterSpacing: -0.5,
  },
  modalInfo: {
    color: '#71717A',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 20,
  },
  fieldInput: {
    backgroundColor: '#09090B',
    borderWidth: 1,
    borderColor: '#27272A',
    borderRadius: 12,
    padding: 14,
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 16,
  },
  formRowButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 10,
  },
  cancelAction: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  cancelActionText: {
    color: '#71717A',
    fontWeight: '600',
  },
  confirmAction: {
    backgroundColor: '#6366F1',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  confirmActionText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  disabledBtnAction: {
    opacity: 0.4,
  },
  spinnerBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(9, 9, 11, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  spinnerText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 18,
    marginTop: 16,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  spinnerSubtext: {
    color: '#71717A',
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },
  auditScrollView: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 40,
  },
  auditSheetBody: {
    backgroundColor: '#18181B',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: '#27272A',
    margin: 20,
  },
  inputLabel: {
    color: '#71717A',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  chipCollection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  bankSelectionChip: {
    backgroundColor: '#09090B',
    borderWidth: 1,
    borderColor: '#27272A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
  },
  bankSelectionChipText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  }
});