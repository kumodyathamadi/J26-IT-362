import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { 
  Building, 
  DollarSign, 
  Users, 
  Rocket, 
  Sparkles, 
  AlertCircle, 
  Info, 
  ArrowLeft, 
  ArrowRight, 
  X, 
  ChevronDown, 
  Loader2, 
  FileText,
  Check,
  ShieldCheck,
  Store,
  ShoppingBag,
  UtensilsCrossed,
  Truck,
  Building2,
  Award,
  RotateCcw
} from 'lucide-react';

import ConfirmDiscardDialog from './common/ConfirmDiscardDialog';
import OptionCardGroup from './common/OptionCardGroup';
import SearchableSelect from './common/SearchableSelect';
import CurrencyInput from './common/CurrencyInput';
import NumberStepperInput from './common/NumberStepperInput';
import RatingPillGroup from './common/RatingPillGroup';
import SegmentedPills from './common/SegmentedPills';
import NarrativeTextarea from './common/NarrativeTextarea';
import ScoreSliderInput from './common/ScoreSliderInput';
import CompactModelCards from './common/CompactModelCards';
import FormLanguageToggle from './common/FormLanguageToggle';
import { useFormDraft } from '../utils/useFormDraft';
import { useLanguage } from '../context/LanguageContext';
import { getFormText } from '../utils/formI18n';

const SRI_LANKA_DISTRICTS = [
  'Colombo',
  'Gampaha',
  'Kalutara'
];

const LOCATION_SUITABILITY_DESCRIPTORS = {
  1: 'Very Low Accessibility',
  2: 'Suboptimal Catchment',
  3: 'Standard Commercial',
  4: 'Prime Footfall Zone',
  5: 'Exceptional City Hub',
};

const AVAILABLE_EQUIPMENT_DESCRIPTORS = {
  1: 'Minimal Tooling',
  2: 'Basic Essentials',
  3: 'Adequate Machinery',
  4: 'Well Equipped',
  5: 'Fully Equipped Commercial',
};

const REQUIRED_EQUIPMENT_DESCRIPTORS = {
  1: 'Low Demand',
  2: 'Moderate Needs',
  3: 'Standard Equipment',
  4: 'High Investment Need',
  5: 'Critical Specialization',
};

const SUPPLIER_AVAILABILITY_DESCRIPTORS = {
  1: 'Scarce Local Supply',
  2: 'Limited Wholesale',
  3: 'Moderate Channel',
  4: 'Reliable Vendors',
  5: 'Abundant Local Supply',
};

const COMPETITION_LEVEL_OPTIONS = [
  { value: 'Low', label: 'Low', subtitle: 'Few nearby alternatives', color: '#10b981' },
  { value: 'Moderate', label: 'Moderate', subtitle: 'Established local competitors', color: '#f59e0b' },
  { value: 'High', label: 'High', subtitle: 'Intense commercial rivalry', color: '#f43f5e' },
];

const DISTRICT_TO_PROVINCE = {
  'colombo': 'Western', 'gampaha': 'Western', 'kalutara': 'Western', 'kaluthara': 'Western',
  'kandy': 'Central', 'matale': 'Central', 'nuwara eliya': 'Central',
  'galle': 'Southern', 'matara': 'Southern', 'hambantota': 'Southern',
  'jaffna': 'Northern', 'kilinochchi': 'Northern', 'mannar': 'Northern',
  'vavuniya': 'Northern', 'mullaitivu': 'Northern',
  'batticaloa': 'Eastern', 'ampara': 'Eastern', 'trincomalee': 'Eastern',
  'kurunegala': 'North Western', 'puttalam': 'North Western',
  'anuradhapura': 'North Central', 'polonnaruwa': 'North Central',
  'badulla': 'Uva', 'monaragala': 'Uva',
  'ratnapura': 'Sabaragamuwa', 'kegalle': 'Sabaragamuwa'
};

const CATEGORY_OPTIONS = [
  {
    value: 'Grocery / Mini-Mart',
    label: 'Grocery / Mini-Mart',
    subtitle: 'Daily essentials & retail food',
    icon: Store
  },
  {
    value: 'Clothing / Garment',
    label: 'Clothing / Garment',
    subtitle: 'Apparel, textiles & boutique',
    icon: ShoppingBag
  },
  {
    value: 'Beauty Salon',
    label: 'Beauty Salon',
    subtitle: 'Hair, styling & personal care',
    icon: Sparkles
  },
  {
    value: 'Bakery / Food',
    label: 'Bakery / Food',
    subtitle: 'Baked goods, snacks & meals',
    icon: UtensilsCrossed
  }
];

const matchCategoryValue = (optionValue, currentValue) => {
  if (!currentValue) return false;
  if (optionValue === currentValue) return true;
  const o = optionValue.toLowerCase();
  const c = currentValue.toLowerCase();
  if (o.includes('grocery') && (c.includes('grocery') || c.includes('retail'))) return true;
  if (o.includes('clothing') && c.includes('clothing')) return true;
  if ((o.includes('salon') || o.includes('beauty')) && (c.includes('salon') || c.includes('personal care') || c.includes('beauty'))) return true;
  if (o.includes('bakery') && c.includes('bakery')) return true;
  return false;
};

const MODEL_OPTIONS = [
  {
    value: 'Direct Retail / Service',
    label: 'Direct Retail / Service',
    subtitle: 'Physical storefront walk-in counter',
    icon: Store
  },
  {
    value: 'Hybrid Retail + Delivery',
    label: 'Hybrid Retail + Delivery',
    subtitle: 'Storefront with doorstep delivery',
    icon: Truck
  },
  {
    value: 'Wholesale & B2B Supply',
    label: 'Wholesale & B2B Supply',
    subtitle: 'Bulk orders to local businesses',
    icon: Building2
  },
  {
    value: 'Specialized Boutique Service',
    label: 'Specialized Boutique Service',
    subtitle: 'High-touch curated offerings',
    icon: Award
  }
];

const STARTUP_ACTIONS = [
  'Launch New Business Operations',
  'Establish Standalone Retail Store / Mart',
  'Open Dedicated Bakery / Food Production Outlet',
  'Launch Clothing / Garment Boutique',
  'Open Personal Care & Beauty Salon',
  'Establish Local Delivery & Direct Service Counter'
];

const EMPTY_STARTUP_STATE = {
  business_name: '',
  business_stage: 'New Startup',
  business_category: '',
  business_model: '',
  district: '',
  address: '',
  location_type: '',
  proposed_action: '',
  additional_description: '',
  marketing_details: '',
  competitor_information: '',
  financial_overview: '',
  available_capital_lkr: '',
  loan_amount_lkr: '',
  monthly_budget_lkr: '',
  initial_inventory_cost_lkr: '',
  expected_price_lkr: '',
  expected_customers_per_day: '',
  competition_level: '',
  customer_demand_score: '',
  entrepreneur_experience_years: '',
  available_staff_count: '',
  location_suitability_score: '',
  available_equipment_score: '',
  required_equipment_score: '',
  supplier_availability_score: '',
};

const isFieldMissing = (val) => {
  if (val === undefined || val === null) return true;
  if (typeof val === 'string' && val.trim() === '') return true;
  if (typeof val === 'number' && isNaN(val)) return true;
  return false;
};

const REQUIRED_SECTION_1_KEYS = [
  'business_category',
  'business_model',
  'district',
  'location_type'
];

const REQUIRED_SECTION_2_KEYS = [
  'available_capital_lkr',
  'monthly_budget_lkr',
  'expected_price_lkr',
  'expected_customers_per_day',
  'competition_level',
  'customer_demand_score',
  'entrepreneur_experience_years',
  'available_staff_count',
  'location_suitability_score',
  'available_equipment_score',
  'required_equipment_score',
  'supplier_availability_score'
];

const FIELD_HUMAN_LABELS = {
  business_category: 'Business Category',
  business_model: 'Business Model',
  district: 'District',
  location_type: 'Location Type',
  available_capital_lkr: 'Available Startup Capital (LKR)',
  monthly_budget_lkr: 'Expected Monthly Operating Budget (LKR)',
  expected_price_lkr: 'Average Customer Spend per Visit (LKR)',
  expected_customers_per_day: 'Expected Customers / Day',
  competition_level: 'Market Competition Level',
  customer_demand_score: 'Customer Demand Score',
  entrepreneur_experience_years: 'Relevant Business Experience (Years)',
  available_staff_count: 'Available Staff Count',
  location_suitability_score: 'Location Suitability Score',
  available_equipment_score: 'Available Equipment Score',
  required_equipment_score: 'Required Equipment Score',
  supplier_availability_score: 'Supplier Availability Score',
};

const parseOptionalString = (val) => {
  if (val === '' || val === null || val === undefined) return null;
  const s = String(val).trim();
  return s.length > 0 ? s : null;
};

export default function NewBusinessForm({ 
  initialValues = null, 
  aiFilledKeys = null, 
  aiNotice = null,
  onSubmit, 
  loading = false, 
  onSwitchToAi,
  onBack,
  onClose,
  onFormChange,
  stageBadge
}) {
  const { lang } = useLanguage();
  const ft = getFormText(lang);
  const tc = ft.common;
  const ts = ft.startup;

  const localizedDistrictOptions = useMemo(
    () => SRI_LANKA_DISTRICTS.map((d) => ({ value: d, label: tc.districts[d] || d })),
    [tc]
  );

  const localizedCategoryOptions = useMemo(
    () => CATEGORY_OPTIONS.map((opt) => ({
      ...opt,
      label: ts.categories[opt.value]?.label || opt.label,
      subtitle: ts.categories[opt.value]?.subtitle || opt.subtitle,
    })),
    [ts]
  );

  const localizedCompetitionOptions = useMemo(
    () => COMPETITION_LEVEL_OPTIONS.map((opt) => ({
      ...opt,
      label: tc.competition[opt.value]?.label || opt.label,
      subtitle: tc.competition[opt.value]?.subtitle || opt.subtitle,
    })),
    [tc]
  );

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState(() => {
    const merged = { ...EMPTY_STARTUP_STATE };
    if (initialValues) {
      Object.keys(EMPTY_STARTUP_STATE).forEach((k) => {
        if (initialValues[k] !== undefined && initialValues[k] !== null && initialValues[k] !== '') {
          merged[k] = initialValues[k];
        }
      });
    }
    merged.business_stage = 'New Startup';
    return merged;
  });

  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [showConfirmDiscard, setShowConfirmDiscard] = useState(false);

  const modalRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const previousActiveElement = useRef(null);
  const onCloseRef = useRef(onClose);
  const onBackRef = useRef(onBack);
  const onFormChangeRef = useRef(onFormChange);
  const formDataRef = useRef(formData);
  const stepActionRef = useRef({});

  onCloseRef.current = onClose;
  onBackRef.current = onBack;
  onFormChangeRef.current = onFormChange;
  formDataRef.current = formData;

  // Snapshot initial values to track isDirty
  const initialSnapshotRef = useRef(null);
  if (initialSnapshotRef.current === null) {
    const base = { ...EMPTY_STARTUP_STATE };
    if (initialValues) {
      Object.keys(EMPTY_STARTUP_STATE).forEach((k) => {
        if (initialValues[k] !== undefined && initialValues[k] !== null && initialValues[k] !== '') {
          base[k] = initialValues[k];
        }
      });
    }
    base.business_stage = 'New Startup';
    initialSnapshotRef.current = base;
  }

  // Calculate isDirty: true if any field differs from the initial snapshot
  const isDirty = useMemo(() => {
    if (!initialSnapshotRef.current) return false;
    return Object.keys(EMPTY_STARTUP_STATE).some((k) => {
      if (k === 'business_stage') return false;
      const initVal = initialSnapshotRef.current[k] ?? '';
      const curVal = formData[k] ?? '';
      return String(initVal).trim() !== String(curVal).trim();
    });
  }, [formData]);

  // Hook for debounced auto-saving to localStorage under 'sme360:startup-intake-draft'
  const {
    saveStatus,
    availableDraft,
    showDraftBanner,
    lastSavedTimestamp,
    saveDraftNow,
    clearDraft,
    dismissDraftBanner,
  } = useFormDraft({ formData, currentStep, isDirty });



  // Warn on browser tab close or refresh when form is dirty
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
      return '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  // Central close handler executed after confirming or when not dirty
  const handleCloseAction = useCallback(() => {
    if (onFormChangeRef.current) {
      onFormChangeRef.current(formDataRef.current);
    }
    if (onCloseRef.current) {
      onCloseRef.current(formDataRef.current);
    } else if (onBackRef.current) {
      onBackRef.current(formDataRef.current);
    }
  }, []);

  const handleBackAction = useCallback(() => {
    if (onFormChangeRef.current) {
      onFormChangeRef.current(formDataRef.current);
    }
    if (onBackRef.current) {
      onBackRef.current(formDataRef.current);
    }
  }, []);

  // Request close: checks isDirty, routes through ConfirmDiscardDialog if dirty
  const requestClose = useCallback((isBackNavigation = false) => {
    if (!isDirty) {
      if (isBackNavigation) {
        handleBackAction();
      } else {
        handleCloseAction();
      }
      return;
    }
    setShowConfirmDiscard(true);
  }, [isDirty, handleBackAction, handleCloseAction]);

  const requestCloseRef = useRef(requestClose);
  requestCloseRef.current = requestClose;

  // Accessibility: manage focus on mount and handle Escape key + focus trap
  useEffect(() => {
    previousActiveElement.current = document.activeElement;
    if (modalRef.current) {
      modalRef.current.focus();
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (requestCloseRef.current) {
          requestCloseRef.current(false);
        }
        return;
      }

      // Enter key to continue to next step (if not in a textarea or button)
      if (e.key === 'Enter') {
        const tag = e.target.tagName ? e.target.tagName.toUpperCase() : '';
        if (tag === 'TEXTAREA' || tag === 'BUTTON') return;
        
        e.preventDefault();
        const { currentStep: step, handleNextStep1: h1, handleNextStep2: h2, handleSubmit: hSubmit } = stepActionRef.current;
        if (step === 1 && h1) h1();
        else if (step === 2 && h2) h2();
        else if (step === 3 && hSubmit) hSubmit();
      }

      // Focus trap within modal
      if (e.key === 'Tab' && modalRef.current && !showConfirmDiscard) {
        const focusable = modalRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previousActiveElement.current && typeof previousActiveElement.current.focus === 'function') {
        previousActiveElement.current.focus();
      }
    };
  }, [currentStep, showConfirmDiscard]);

  // Autofocus the first field of each step when step changes
  useEffect(() => {
    const timer = setTimeout(() => {
      let targetId = null;
      if (currentStep === 1) targetId = 'business_name';
      else if (currentStep === 2) targetId = 'available_capital_lkr';
      else if (currentStep === 3) targetId = 'marketing_details';

      if (targetId) {
        const el = document.getElementById(targetId);
        if (el && typeof el.focus === 'function') {
          el.focus({ preventScroll: true });
        }
      }
    }, 120);

    return () => clearTimeout(timer);
  }, [currentStep]);

  // Focus and scroll to first invalid field
  const focusFirstInvalidField = (missingKeys) => {
    if (!missingKeys || missingKeys.length === 0) return;
    const firstKey = missingKeys[0];
    setTimeout(() => {
      const el = document.getElementById(firstKey) || 
                 document.getElementById(`${firstKey}-label`) || 
                 document.querySelector(`[name="${firstKey}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (typeof el.focus === 'function') {
          el.focus({ preventScroll: true });
        }
      }
    }, 100);
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    const updatedValue = type === 'number' ? (value === '' ? '' : parseFloat(value)) : value;
    
    setFormData((prev) => {
      const next = {
        ...prev,
        [name]: updatedValue,
      };
      if (onFormChangeRef.current) {
        onFormChangeRef.current(next);
      }
      return next;
    });

    if (showDraftBanner) {
      dismissDraftBanner();
    }

    if (validationError) {
      setValidationError('');
    }
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const isAiFilled = (key) => {
    if (!aiFilledKeys) return false;
    if (aiFilledKeys instanceof Set) return aiFilledKeys.has(key);
    if (Array.isArray(aiFilledKeys)) return aiFilledKeys.includes(key);
    return false;
  };

  const getFieldError = (key) => {
    const val = formData[key];
    const isMissing = isFieldMissing(val);

    if (isMissing) {
      const label = ts.humanLabels[key] || FIELD_HUMAN_LABELS[key];
      if (label) {
        return tc.errors.required(label);
      }
      return null;
    }

    const num = Number(val);

    // Business Name Length Check
    if (key === 'business_name' && typeof val === 'string' && val.trim().length > 0) {
      if (val.trim().length < 2) {
        return tc.errors.businessNameMin;
      }
      if (val.trim().length > 60) {
        return tc.errors.businessNameMax;
      }
    }

    // Available Capital: LKR 10,000 to 100,000,000
    if (key === 'available_capital_lkr') {
      if (num < 10000) {
        return ts.errors.capitalMin;
      }
      if (num > 100000000) {
        return ts.errors.capitalMax;
      }
    }

    // Loan Amount: Up to LKR 75,000,000
    if (key === 'loan_amount_lkr') {
      if (num < 0) {
        return tc.errors.loanNegative;
      }
      if (num > 75000000) {
        return tc.errors.loanMax;
      }
    }

    // Monthly Operating Budget: LKR 5,000 to 50,000,000
    if (key === 'monthly_budget_lkr') {
      if (num < 5000) {
        return ts.errors.budgetMin;
      }
      if (num > 50000000) {
        return ts.errors.budgetMax;
      }
    }

    // Initial Inventory Cost: Up to LKR 60,000,000
    if (key === 'initial_inventory_cost_lkr') {
      if (num < 0) {
        return tc.errors.inventoryNegative;
      }
      if (num > 60000000) {
        return tc.errors.inventoryMax;
      }
    }

    // Expected Customer Spend / Unit Price: LKR 10 to 250,000
    if (key === 'expected_price_lkr') {
      if (num < 10) {
        return tc.errors.priceMin;
      }
      if (num > 250000) {
        return tc.errors.priceMax;
      }
    }

    // Expected Customers per Day: 1 to 2,500
    if (key === 'expected_customers_per_day') {
      if (num < 1) {
        return ts.errors.customersMin;
      }
      if (num > 2500) {
        return ts.errors.customersMax;
      }
    }

    // Customer Demand Score: 1 to 100
    if (key === 'customer_demand_score' && (num < 1 || num > 100)) {
      return tc.errors.demandRange;
    }

    // Operating Days per Month: 10 to 31
    if (key === 'expected_operating_days_per_month' && (num < 10 || num > 31)) {
      return tc.errors.operatingDaysRange;
    }

    // Entrepreneur Experience: 0 to 60 years
    if (key === 'entrepreneur_experience_years') {
      if (num < 0) {
        return ts.errors.expNegative;
      }
      if (num > 60) {
        return ts.errors.expMax;
      }
    }

    // Staff Count: 0 to 100 staff
    if (key === 'available_staff_count') {
      if (num < 0) {
        return ts.errors.staffNegative;
      }
      if (num > 100) {
        return ts.errors.staffMax;
      }
    }

    if (key === 'required_staff_count') {
      if (num < 0) {
        return ts.errors.staffNegative;
      }
      if (num > 100) {
        return ts.errors.staffMax;
      }
    }

    return null;
  };

  // Required remaining fields counters
  const missingStep1Keys = useMemo(
    () => REQUIRED_SECTION_1_KEYS.filter((k) => !!getFieldError(k)),
    [formData, lang]
  );
  const remainingCountStep1 = missingStep1Keys.length;

  const missingStep2Keys = useMemo(
    () => REQUIRED_SECTION_2_KEYS.filter((k) => !!getFieldError(k)),
    [formData, lang]
  );
  const remainingCountStep2 = missingStep2Keys.length;

  const handleNextStep1 = () => {
    if (missingStep1Keys.length > 0) {
      const touchedUpdates = {};
      missingStep1Keys.forEach((k) => { touchedUpdates[k] = true; });
      setTouched((prev) => ({ ...prev, ...touchedUpdates }));

      if (missingStep1Keys.length === 1) {
        setValidationError(getFieldError(missingStep1Keys[0]));
      } else {
        const labels = missingStep1Keys.map((k) => ts.humanLabels[k] || FIELD_HUMAN_LABELS[k] || k).join(', ');
        setValidationError(tc.pleaseCompleteFields(labels));
      }
      focusFirstInvalidField(missingStep1Keys);
      return;
    }

    setValidationError('');
    setCurrentStep(2);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  const handleNextStep2 = () => {
    if (missingStep2Keys.length > 0) {
      const touchedUpdates = {};
      missingStep2Keys.forEach((k) => { touchedUpdates[k] = true; });
      setTouched((prev) => ({ ...prev, ...touchedUpdates }));

      if (missingStep2Keys.length === 1) {
        setValidationError(getFieldError(missingStep2Keys[0]));
      } else {
        const labels = missingStep2Keys.map((k) => ts.humanLabels[k] || FIELD_HUMAN_LABELS[k] || k).join(', ');
        setValidationError(tc.pleaseCompleteFields(labels));
      }
      focusFirstInvalidField(missingStep2Keys);
      return;
    }

    setValidationError('');
    setCurrentStep(3);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  const handlePrevStep = (targetStep) => {
    setValidationError('');
    setCurrentStep(targetStep);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  // Stepper click handler with validation gate for forward jumps
  const handleStepClick = (targetStep) => {
    if (targetStep === currentStep) return;

    if (targetStep < currentStep) {
      // Always allow jumping backward without losing data
      handlePrevStep(targetStep);
      return;
    }

    // Jumping forward requires previous steps to be valid
    if (targetStep === 2) {
      handleNextStep1();
    } else if (targetStep === 3) {
      if (missingStep1Keys.length > 0) {
        setCurrentStep(1);
        handleNextStep1();
      } else if (missingStep2Keys.length > 0) {
        setCurrentStep(2);
        handleNextStep2();
      } else {
        setValidationError('');
        setCurrentStep(3);
      }
    }
  };

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setSubmitted(true);

    if (missingStep1Keys.length > 0) {
      setCurrentStep(1);
      const touchedUpdates = {};
      missingStep1Keys.forEach((k) => { touchedUpdates[k] = true; });
      setTouched((prev) => ({ ...prev, ...touchedUpdates }));
      const labels = missingStep1Keys.map((k) => ts.humanLabels[k] || FIELD_HUMAN_LABELS[k] || k).join(', ');
      setValidationError(tc.pleaseCompleteStep1(labels));
      focusFirstInvalidField(missingStep1Keys);
      return;
    }

    if (missingStep2Keys.length > 0) {
      setCurrentStep(2);
      const touchedUpdates = {};
      missingStep2Keys.forEach((k) => { touchedUpdates[k] = true; });
      setTouched((prev) => ({ ...prev, ...touchedUpdates }));
      const labels = missingStep2Keys.map((k) => ts.humanLabels[k] || FIELD_HUMAN_LABELS[k] || k).join(', ');
      setValidationError(tc.pleaseCompleteStep2(labels));
      focusFirstInvalidField(missingStep2Keys);
      return;
    }

    const OPTIONAL_NUMERIC_KEYS = [
      'loan_amount_lkr',
      'initial_inventory_cost_lkr',
      'business_name'
    ];

    const invalidKey = OPTIONAL_NUMERIC_KEYS.find((k) => !!getFieldError(k));
    if (invalidKey) {
      if (['loan_amount_lkr', 'initial_inventory_cost_lkr'].includes(invalidKey)) {
        setCurrentStep(2);
      } else if (invalidKey === 'business_name') {
        setCurrentStep(1);
      }
      setTouched((prev) => ({ ...prev, [invalidKey]: true }));
      setValidationError(getFieldError(invalidKey));
      focusFirstInvalidField([invalidKey]);
      return;
    }

    setValidationError('');

    const distLower = (formData.district || 'colombo').trim().toLowerCase();
    const derivedProvince = DISTRICT_TO_PROVINCE[distLower] || 'Western';

    const finalPayload = {
      business_name: parseOptionalString(formData.business_name),
      business_stage: 'New Startup',
      business_category: parseOptionalString(formData.business_category),
      business_model: parseOptionalString(formData.business_model) || 'Direct Retail / Service',
      district: parseOptionalString(formData.district) || 'Colombo',
      province: derivedProvince,
      address: parseOptionalString(formData.address),
      location_type: parseOptionalString(formData.location_type) || 'Suburban Commercial Hub',
      proposed_action: parseOptionalString(formData.proposed_action) || 'Launch New Business Operations',
      additional_description: parseOptionalString(formData.additional_description),
      marketing_details: parseOptionalString(formData.marketing_details),
      competitor_information: parseOptionalString(formData.competitor_information),
      financial_overview: parseOptionalString(formData.financial_overview),
      
      available_capital_lkr: Number(formData.available_capital_lkr),
      loan_amount_lkr: isFieldMissing(formData.loan_amount_lkr) ? 0.0 : Number(formData.loan_amount_lkr),
      monthly_budget_lkr: Number(formData.monthly_budget_lkr),
      initial_inventory_cost_lkr: isFieldMissing(formData.initial_inventory_cost_lkr) ? 0.0 : Number(formData.initial_inventory_cost_lkr),
      expected_price_lkr: Number(formData.expected_price_lkr),
      
      expected_customers_per_day: Math.round(Number(formData.expected_customers_per_day)),
      competition_level: parseOptionalString(formData.competition_level) || 'Moderate',
      customer_demand_score: Math.round(Number(formData.customer_demand_score)),
      entrepreneur_experience_years: Math.round(Number(formData.entrepreneur_experience_years)),
      available_staff_count: Math.round(Number(formData.available_staff_count)),
      
      location_suitability_score: Math.round(Number(formData.location_suitability_score)),
      available_equipment_score: Math.round(Number(formData.available_equipment_score)),
      required_equipment_score: Math.round(Number(formData.required_equipment_score)),
      supplier_availability_score: Math.round(Number(formData.supplier_availability_score)),
    };

    ['business_name', 'address', 'business_model', 'additional_description', 'marketing_details', 'competitor_information', 'financial_overview'].forEach((k) => {
      if (!finalPayload[k]) {
        delete finalPayload[k];
      }
    });

    // Clear draft upon successful submission
    clearDraft();

    onSubmit(finalPayload);
  };

  stepActionRef.current = {
    handleNextStep1,
    handleNextStep2,
    handleSubmit,
    currentStep,
  };

  // Draft Banner actions
  const handleResumeDraft = () => {
    if (availableDraft && availableDraft.formData) {
      setFormData((prev) => ({
        ...prev,
        ...availableDraft.formData,
        business_stage: 'New Startup',
      }));
      if (availableDraft.currentStep) {
        setCurrentStep(availableDraft.currentStep);
      }
      dismissDraftBanner();
    }
  };

  const handleStartFresh = () => {
    clearDraft();
    const fresh = { ...EMPTY_STARTUP_STATE };
    if (initialValues) {
      Object.keys(EMPTY_STARTUP_STATE).forEach((k) => {
        if (initialValues[k] !== undefined && initialValues[k] !== null && initialValues[k] !== '') {
          fresh[k] = initialValues[k];
        }
      });
    }
    fresh.business_stage = 'New Startup';
    setFormData(fresh);
    setCurrentStep(1);
    setValidationError('');
  };

  // Confirm Discard dialog actions
  const handleDialogKeepEditing = () => {
    setShowConfirmDiscard(false);
  };

  const handleDialogSaveAndClose = () => {
    saveDraftNow(formData, currentStep);
    setShowConfirmDiscard(false);
    handleCloseAction();
  };

  const handleDialogDiscard = () => {
    clearDraft();
    setShowConfirmDiscard(false);
    handleCloseAction();
  };

  // Derived Province for read-only preview
  const distKey = (formData.district || '').trim().toLowerCase();
  const derivedProvinceDisplay = DISTRICT_TO_PROVINCE[distKey]
    ? (lang === 'si' ? tc.provinceWestern : `${DISTRICT_TO_PROVINCE[distKey]} ${tc.provinceSuffix}`)
    : formData.district
    ? tc.autoDerived
    : tc.autoFilledPending;

  const renderFloatingField = ({
    label,
    name,
    isRequired = false,
    helperText,
    isSelect = false,
    isTextarea = false,
    isCustom = false,
    charCounter = null,
    children
  }) => {
    const errorMsg = getFieldError(name);
    const showError = (touched[name] || submitted) && !!errorMsg;
    const isAi = isAiFilled(name);

    if (isCustom) {
      return (
        <div className="floating-field-wrapper" style={{ marginBottom: '0.35rem' }}>
          <div className="floating-field-top-row" style={{ marginBottom: '0.35rem' }}>
            <label 
              className="floating-field-label" 
              htmlFor={name} 
              id={`${name}-label`}
              style={{ color: showError ? '#f87171' : undefined }}
            >
              {label}
              {isRequired && <span className="req-asterisk" title="Required field">*</span>}
            </label>

            {isAi && (
              <span className="floating-field-ai-badge" title="Populated automatically by AI">
                <Sparkles size={10} />
                <span>{tc.aiFilled}</span>
              </span>
            )}
          </div>

          <div className={showError ? 'has-error' : ''}>
            {children}
          </div>

          {helperText && !showError && (
            <div className="floating-field-helper-hint" style={{ marginTop: '0.25rem' }}>
              <Info size={11} style={{ flexShrink: 0 }} />
              <span>{helperText}</span>
            </div>
          )}

          {showError && (
            <div className="floating-field-error-text" style={{ marginTop: '0.25rem' }}>
              <AlertCircle size={12} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className={`floating-field-wrapper ${isTextarea ? 'is-textarea' : ''}`}>
        <div className={`floating-field-container ${showError ? 'has-error' : ''}`}>
          <div className="floating-field-top-row">
            <label className="floating-field-label" htmlFor={name} id={`${name}-label`}>
              {label}
              {isRequired && <span className="req-asterisk" title="Required field">*</span>}
            </label>

            {isAi && (
              <span className="floating-field-ai-badge" title="Populated automatically by AI">
                <Sparkles size={10} />
                <span>{tc.aiFilled}</span>
              </span>
            )}
          </div>

          {isSelect ? (
            <div className="floating-select-wrapper">
              {children}
              <ChevronDown size={16} className="floating-select-chevron" />
            </div>
          ) : (
            children
          )}
        </div>

        {helperText && !showError && (
          <div className="floating-field-helper-hint">
            <Info size={11} style={{ flexShrink: 0 }} />
            <span>{helperText}</span>
          </div>
        )}

        {showError && (
          <div className="floating-field-error-text">
            <AlertCircle size={12} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {!showError && charCounter && (
          <div className="floating-field-counter">
            {charCounter}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* 
        NO CLICK-TO-CLOSE on backdrop overlay:
        Clicking outside does nothing to prevent accidental data loss.
      */}
      <div 
        className="fullscreen-form-wrapper startup-theme" 
        role="main"

        aria-labelledby="modal-title"
      >
        <div 
          className="fullscreen-form-card startup-card" 
          ref={modalRef} 
          tabIndex={-1}


        >
          {/* Background Glow */}
          <div className="modal-deco-backdrop">
            <div className="modal-deco-glow" />
          </div>

          {/* Modal Header */}
          <div className="fullscreen-header-section" style={{ paddingBottom: '0.85rem' }}>
            <div className="modal-top-actions">
              {currentStep === 1 && onBack ? (
                <button 
                  type="button" 
                  onClick={() => requestClose(true)} 
                  className="fullscreen-back-btn" 
                  title="Return to Dashboard"
                  id="modal-btn-back"
                >
                  <ArrowLeft size={14} />
                  <span>{tc.backToDashboard}</span>
                </button>
              ) : currentStep > 1 ? (
                <button 
                  type="button" 
                  onClick={() => handlePrevStep(currentStep - 1)} 
                  className="fullscreen-back-btn" 
                  title={tc.backToStep(currentStep - 1)}
                  id="modal-btn-step-back"
                >
                  <ArrowLeft size={14} />
                  <span>{tc.backToStep(currentStep - 1)}</span>
                </button>
              ) : <div />}

              {/* Header Right: Language Toggle + Draft Indicator + Close (X) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <FormLanguageToggle />

                {saveStatus === 'saved' && (
                  <span className="draft-saved-pill" title="Changes auto-saved to your browser">
                    <Check size={11} />
                    <span>{tc.draftSaved}</span>
                  </span>
                )}
                {saveStatus === 'saving' && (
                  <span className="draft-saving-pill">
                    <Loader2 size={11} className="spin" />
                    <span>{tc.saving}</span>
                  </span>
                )}

                {onClose && (
                  <button 
                    type="button" 
                    onClick={() => requestClose(false)} 
                    className="modal-close-icon-btn" 
                    title={tc.closeFormTitle}
                    id="modal-btn-close"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>

            {/* Stage Badge & Step Progress Hint */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem', marginTop: '0.2rem' }}>
              <span 
                className="intake-stage-badge"
                style={{ 
                  padding: '0.2rem 0.65rem', 
                  borderRadius: '16px', 
                  fontSize: '0.74rem', 
                  fontWeight: 700, 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  gap: '0.35rem' 
                }}
              >
                <Rocket size={12} /> {ts.stageBadge}
              </span>
              <span className="intake-stage-dot" style={{ fontSize: '0.75rem', fontWeight: 600 }}>•</span>
              <span className="intake-step-hint" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                {tc.stepOf(currentStep, 3)}
              </span>
            </div>

            <h2 id="modal-title" className="modal-title" style={{ marginTop: '0.4rem', fontSize: '1.3rem' }}>
              {ts.stepTitles[currentStep]}
            </h2>

            <p className="modal-subtitle" style={{ fontSize: '0.8rem', maxWidth: '640px', margin: '0 auto' }}>
              {ts.stepSubtitles[currentStep]}
            </p>

            {/* Stepper with click navigation */}
            <div className="form-step-stepper" style={{ marginTop: '0.75rem', marginBottom: '0.1rem' }}>
              <div 
                className={`form-step-pill ${currentStep === 1 ? 'active' : currentStep > 1 ? 'completed' : ''}`}
                onClick={() => handleStepClick(1)}
                style={{ cursor: currentStep > 1 ? 'pointer' : 'default' }}
                title={ts.stepperLabels[1]}
              >
                <div className="form-step-number">
                  {currentStep > 1 ? <Check size={11} /> : '1'}
                </div>
                <span className="form-step-label">{ts.stepperLabels[1]}</span>
              </div>

              <div className={`form-step-track ${currentStep > 1 ? 'filled' : ''}`} />

              <div 
                className={`form-step-pill ${currentStep === 2 ? 'active' : currentStep > 2 ? 'completed' : ''}`}
                onClick={() => handleStepClick(2)}
                style={{ cursor: (currentStep > 2 || remainingCountStep1 === 0) ? 'pointer' : 'not-allowed' }}
                title={ts.stepperLabels[2]}
              >
                <div className="form-step-number">
                  {currentStep > 2 ? <Check size={11} /> : '2'}
                </div>
                <span className="form-step-label">{ts.stepperLabels[2]}</span>
              </div>

              <div className={`form-step-track ${currentStep > 2 ? 'filled' : ''}`} />

              <div 
                className={`form-step-pill ${currentStep === 3 ? 'active' : ''}`}
                onClick={() => handleStepClick(3)}
                style={{ cursor: (remainingCountStep1 === 0 && remainingCountStep2 === 0) ? 'pointer' : 'not-allowed' }}
                title={ts.stepperLabels[3]}
              >
                <div className="form-step-number">3</div>
                <span className="form-step-label">{ts.stepperLabels[3]}</span>
              </div>
            </div>

            {/* Unfinished Draft Resume Banner */}
            {availableDraft && showDraftBanner && (
              <div className="draft-banner">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#7dd3fc', fontSize: '0.8rem' }}>
                  <FileText size={15} className="text-sky-400" style={{ flexShrink: 0 }} />
                  <span>
                    {tc.unfinishedDraft}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={handleStartFresh}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#94a3b8',
                      fontSize: '0.76rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      padding: '0.35rem 0.5rem',
                    }}
                    onMouseEnter={(e) => e.target.style.color = '#f8fafc'}
                    onMouseLeave={(e) => e.target.style.color = '#94a3b8'}
                  >
                    {tc.startFresh}
                  </button>
                  <span style={{ color: 'rgba(56, 189, 248, 0.4)' }}>|</span>
                  <button
                    type="button"
                    onClick={handleResumeDraft}
                    className="btn btn-primary"
                    style={{
                      padding: '0.35rem 0.75rem',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      background: '#0284c7',
                      color: '#ffffff',
                      borderRadius: '6px',
                    }}
                  >
                    {tc.resume}
                  </button>
                </div>
              </div>
            )}

            {/* Validation Error Banner */}
            {validationError && (
              <div style={{ 
                background: 'rgba(239, 68, 68, 0.12)', 
                border: '1px solid rgba(239, 68, 68, 0.35)', 
                padding: '0.6rem 0.95rem', 
                borderRadius: '8px', 
                marginTop: '0.65rem', 
                color: '#fca5a5', 
                fontSize: '0.8rem', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.55rem',
                textAlign: 'left'
              }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{validationError}</span>
              </div>
            )}
          </div>

          {/* Form Body with Responsive Two-Column Grid */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            <div 
              className="fullscreen-body-content" 
              ref={scrollContainerRef}
              style={{ paddingBottom: '3rem' }}
            >
              
              {/* STEP 1: Startup Profile & Location */}
              {currentStep === 1 && (
                <div className="form-step-content wizard-form-grid">
                  <div className="modal-section-header first-section wizard-col-full">
                    <div className="modal-section-title-wrap" style={{ color: '#60a5fa' }}>
                      <Building size={16} />
                      <span>{ts.sections.s1Profile}</span>
                    </div>
                    <div className="modal-section-line" />
                  </div>

                  {/* Business Name (Spans both columns) */}
                  <div className="wizard-col-full">
                    {renderFloatingField({
                      label: ts.fields.business_name.label,
                      name: 'business_name',
                      helperText: ts.fields.business_name.helper,
                      children: (
                        <input 
                          id="business_name"
                          type="text" 
                          name="business_name" 
                          value={formData.business_name} 
                          onChange={handleChange}
                          onBlur={() => handleBlur('business_name')}
                          placeholder={ts.fields.business_name.placeholder}
                          className="floating-field-input" 
                        />
                      )
                    })}
                  </div>

                  {/* Business Category (4 selectable icon cards full width) */}
                  <div className="wizard-col-full">
                    <OptionCardGroup
                      label={ts.fields.business_category.label}
                      name="business_category"
                      isRequired={true}
                      value={formData.business_category}
                      options={localizedCategoryOptions}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={(touched.business_category || submitted) ? getFieldError('business_category') : null}
                      isAi={isAiFilled('business_category')}
                      matchFn={matchCategoryValue}
                      columns={4}
                      helperText={ts.fields.business_category.helper}
                    />
                  </div>

                  {/* Row of 3 on Desktop: Business Model, Operating District, Province */}
                  <div className="wizard-col-full wizard-grid-3">
                    {/* Business Model */}
                    <div className="wizard-col-third">
                      {renderFloatingField({
                        label: ts.fields.business_model.label,
                        name: 'business_model',
                        isRequired: true,
                        isCustom: true,
                        helperText: ts.fields.business_model.helper,
                        children: (
                          <CompactModelCards
                            name="business_model"
                            value={formData.business_model}
                            onChange={handleChange}
                            onBlur={handleBlur}
                          />
                        )
                      })}
                    </div>

                    {/* Operating District (Searchable Dropdown) */}
                    <div className="wizard-col-third">
                      <SearchableSelect
                        label={ts.fields.district.label}
                        name="district"
                        isRequired={true}
                        value={formData.district}
                        options={localizedDistrictOptions}
                        placeholder={tc.typeToSearch}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        error={(touched.district || submitted) ? getFieldError('district') : null}
                        isAi={isAiFilled('district')}
                        helperText={ts.fields.district.helper}
                      />
                    </div>

                    {/* Province (Auto-Derived Read-Only Dashed-Border Field) */}
                    <div className="wizard-col-third">
                      <div className="floating-field-wrapper">
                        <div 
                          className="floating-field-container is-locked-field"
                          style={{
                            background: 'rgba(15, 23, 42, 0.45)',
                            border: '1px dashed rgba(56, 189, 248, 0.35)',
                            cursor: 'not-allowed',
                          }}
                        >
                          <div className="floating-field-top-row">
                            <label className="floating-field-label" htmlFor="derived_province" style={{ color: '#94a3b8' }}>
                              {ts.fields.province.label}
                            </label>

                            <span className="floating-field-locked-badge" style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem' }}>
                              <ShieldCheck size={10} />
                              <span>{tc.autoFilled}</span>
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', marginTop: '0.2rem' }}>
                            <input
                              id="derived_province"
                              type="text"
                              readOnly
                              disabled
                              value={derivedProvinceDisplay}
                              className="floating-field-input"
                              style={{
                                color: formData.district ? '#38bdf8' : '#64748b',
                                fontWeight: formData.district ? 700 : 500,
                                cursor: 'not-allowed',
                                border: 'none',
                                padding: 0,
                                background: 'transparent',
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Operating Location Setting */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.location_type.label,
                      name: 'location_type',
                      isRequired: true,
                      isSelect: true,
                      children: (
                        <select 
                          id="location_type"
                          name="location_type" 
                          value={formData.location_type} 
                          onChange={handleChange}
                          onBlur={() => handleBlur('location_type')}
                          className="floating-field-select"
                        >
                          <option value="">{tc.locationOptions.placeholder}</option>
                          <option value="Commercial City Center">{tc.locationOptions['Commercial City Center']}</option>
                          <option value="Suburban Commercial Hub">{tc.locationOptions['Suburban Commercial Hub']}</option>
                          <option value="Residential Main Road">{tc.locationOptions['Residential Main Road']}</option>
                          <option value="Transit Station Vicinity">{tc.locationOptions['Transit Station Vicinity']}</option>
                          <option value="Rural Town Center">{tc.locationOptions['Rural Town Center']}</option>
                        </select>
                      )
                    })}
                  </div>

                  {/* Proposed Startup Action */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.proposed_action.label,
                      name: 'proposed_action',
                      isSelect: true,
                      helperText: ts.fields.proposed_action.helper,
                      children: (
                        <select 
                          id="proposed_action"
                          name="proposed_action" 
                          value={formData.proposed_action} 
                          onChange={handleChange}
                          onBlur={() => handleBlur('proposed_action')}
                          className="floating-field-select"
                        >
                          <option value="">{ts.startupActionsPlaceholder}</option>
                          {STARTUP_ACTIONS.map((a) => (
                            <option key={a} value={a}>{ts.startupActions[a] || a}</option>
                          ))}
                        </select>
                      )
                    })}
                  </div>

                  {/* Startup Concept & Value Proposition */}
                  <div className="wizard-col-full">
                    {renderFloatingField({
                      label: ts.fields.additional_description.label,
                      name: 'additional_description',
                      isCustom: true,
                      helperText: ts.fields.additional_description.helper,
                      children: (
                        <NarrativeTextarea
                          id="additional_description"
                          name="additional_description" 
                          value={formData.additional_description} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          rows={3}
                          placeholder={ts.fields.additional_description.placeholder}
                          examples={ts.fields.additional_description.examples}
                        />
                      )
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: Capital, Demand & Operations */}
              {currentStep === 2 && (
                <div className="form-step-content wizard-form-grid">
                  {/* SECTION 1: STARTUP CAPITAL & OPERATING BUDGET */}
                  <div className="wizard-col-full wizard-section-label" style={{ color: 'var(--accent-teal)' }}>
                    <span>{ts.sections.s2Capital}</span>
                  </div>

                  {/* Available Capital */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.available_capital_lkr.label,
                      name: 'available_capital_lkr',
                      isRequired: true,
                      helperText: ts.fields.available_capital_lkr.helper,
                      children: (
                        <CurrencyInput
                          id="available_capital_lkr"
                          name="available_capital_lkr" 
                          value={formData.available_capital_lkr} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder={ts.fields.available_capital_lkr.placeholder}
                        />
                      )
                    })}
                  </div>

                  {/* Loan Financing */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.loan_amount_lkr.label,
                      name: 'loan_amount_lkr',
                      helperText: ts.fields.loan_amount_lkr.helper,
                      children: (
                        <CurrencyInput
                          id="loan_amount_lkr"
                          name="loan_amount_lkr" 
                          value={formData.loan_amount_lkr} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder={ts.fields.loan_amount_lkr.placeholder}
                        />
                      )
                    })}
                  </div>

                  {/* Monthly Budget */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.monthly_budget_lkr.label,
                      name: 'monthly_budget_lkr',
                      isRequired: true,
                      helperText: ts.fields.monthly_budget_lkr.helper,
                      children: (
                        <CurrencyInput
                          id="monthly_budget_lkr"
                          name="monthly_budget_lkr" 
                          value={formData.monthly_budget_lkr} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder={ts.fields.monthly_budget_lkr.placeholder}
                        />
                      )
                    })}
                  </div>

                  {/* Initial Inventory Investment */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.initial_inventory_cost_lkr.label,
                      name: 'initial_inventory_cost_lkr',
                      helperText: ts.fields.initial_inventory_cost_lkr.helper,
                      children: (
                        <CurrencyInput
                          id="initial_inventory_cost_lkr"
                          name="initial_inventory_cost_lkr" 
                          value={formData.initial_inventory_cost_lkr} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder={ts.fields.initial_inventory_cost_lkr.placeholder}
                        />
                      )
                    })}
                  </div>

                  {/* SECTION 2: DAILY PATRON THROUGHPUT & PRICING */}
                  <div className="wizard-col-full wizard-section-label" style={{ color: '#38bdf8' }}>
                    <span>{ts.sections.s2Demand}</span>
                  </div>

                  {/* Average Customer Spend per Visit */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.expected_price_lkr.label,
                      name: 'expected_price_lkr',
                      isRequired: true,
                      helperText: ts.fields.expected_price_lkr.helper,
                      children: (
                        <CurrencyInput
                          id="expected_price_lkr"
                          name="expected_price_lkr" 
                          value={formData.expected_price_lkr} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder={ts.fields.expected_price_lkr.placeholder}
                        />
                      )
                    })}
                  </div>

                  {/* Expected Customers / Day */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.expected_customers_per_day.label,
                      name: 'expected_customers_per_day',
                      isRequired: true,
                      helperText: ts.fields.expected_customers_per_day.helper,
                      children: (
                        <NumberStepperInput
                          id="expected_customers_per_day"
                          name="expected_customers_per_day" 
                          value={formData.expected_customers_per_day} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          unit={tc.units.patronsPerDay}
                          min={1}
                          placeholder={ts.fields.expected_customers_per_day.placeholder}
                        />
                      )
                    })}
                  </div>

                  {/* Market Competition Level (Segmented Control with colored dots) */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.competition_level.label,
                      name: 'competition_level',
                      isRequired: true,
                      isCustom: true,
                      helperText: ts.fields.competition_level.helper,
                      children: (
                        <SegmentedPills
                          name="competition_level"
                          value={formData.competition_level}
                          options={localizedCompetitionOptions}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                      )
                    })}
                  </div>

                  {/* Customer Demand Score (1-100) */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.customer_demand_score.label,
                      name: 'customer_demand_score',
                      isRequired: true,
                      isCustom: true,
                      helperText: ts.fields.customer_demand_score.helper,
                      children: (
                        <ScoreSliderInput
                          id="customer_demand_score"
                          name="customer_demand_score" 
                          value={formData.customer_demand_score} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          min={1}
                          max={100}
                          suffix="/100"
                          placeholder="65"
                        />
                      )
                    })}
                  </div>

                  {/* SECTION 3: TEAM READINESS & EXPERIENCE */}
                  <div className="wizard-col-full wizard-section-label" style={{ color: '#c084fc' }}>
                    <span>{ts.sections.s2Team}</span>
                  </div>

                  {/* Relevant Experience (Years) */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.entrepreneur_experience_years.label,
                      name: 'entrepreneur_experience_years',
                      isRequired: true,
                      helperText: ts.fields.entrepreneur_experience_years.helper,
                      children: (
                        <NumberStepperInput
                          id="entrepreneur_experience_years"
                          name="entrepreneur_experience_years" 
                          value={formData.entrepreneur_experience_years} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          unit={tc.units.years}
                          min={0}
                          max={50}
                          placeholder={ts.fields.entrepreneur_experience_years.placeholder}
                        />
                      )
                    })}
                  </div>

                  {/* Available Initial Staff Count */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.available_staff_count.label,
                      name: 'available_staff_count',
                      isRequired: true,
                      helperText: ts.fields.available_staff_count.helper,
                      children: (
                        <NumberStepperInput
                          id="available_staff_count"
                          name="available_staff_count" 
                          value={formData.available_staff_count} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          unit={tc.units.staff}
                          min={0}
                          max={50}
                          placeholder={ts.fields.available_staff_count.placeholder}
                        />
                      )
                    })}
                  </div>

                  {/* SECTION 4: OPERATIONAL READINESS RATINGS (1-5) */}
                  <div className="wizard-col-full wizard-section-label" style={{ color: '#fbbf24' }}>
                    <span>{ts.sections.s2Ratings}</span>
                  </div>

                  {/* Location Suitability */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.location_suitability_score.label,
                      name: 'location_suitability_score',
                      isRequired: true,
                      isCustom: true,
                      children: (
                        <RatingPillGroup
                          name="location_suitability_score"
                          value={formData.location_suitability_score}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          descriptors={tc.descriptors.locationSuitability}
                        />
                      )
                    })}
                  </div>

                  {/* Available Equipment */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.available_equipment_score.label,
                      name: 'available_equipment_score',
                      isRequired: true,
                      isCustom: true,
                      children: (
                        <RatingPillGroup
                          name="available_equipment_score"
                          value={formData.available_equipment_score}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          descriptors={tc.descriptors.availableEquipment}
                        />
                      )
                    })}
                  </div>

                  {/* Required Equipment */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.required_equipment_score.label,
                      name: 'required_equipment_score',
                      isRequired: true,
                      isCustom: true,
                      children: (
                        <RatingPillGroup
                          name="required_equipment_score"
                          value={formData.required_equipment_score}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          descriptors={tc.descriptors.requiredEquipment}
                        />
                      )
                    })}
                  </div>

                  {/* Supplier Availability */}
                  <div className="wizard-col-half">
                    {renderFloatingField({
                      label: ts.fields.supplier_availability_score.label,
                      name: 'supplier_availability_score',
                      isRequired: true,
                      isCustom: true,
                      children: (
                        <RatingPillGroup
                          name="supplier_availability_score"
                          value={formData.supplier_availability_score}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          descriptors={tc.descriptors.supplierAvailability}
                        />
                      )
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: Startup Strategy & Plan Narrative (Optional) */}
              {currentStep === 3 && (
                <div className="form-step-content wizard-form-grid">
                  <div className="modal-section-header first-section wizard-col-full">
                    <div className="modal-section-title-wrap" style={{ color: 'var(--accent-teal)' }}>
                      <FileText size={16} />
                      <span>{ts.sections.s3Narrative}</span>
                    </div>
                    <div className="modal-section-line" />
                  </div>

                  {/* Natural Language AI Assistant Banner if onSwitchToAi is provided */}
                  {onSwitchToAi && (
                    <div 
                      className="wizard-col-full"
                      style={{
                        background: 'rgba(56, 189, 248, 0.08)',
                        border: '1px solid rgba(56, 189, 248, 0.25)',
                        borderRadius: '12px',
                        padding: '0.75rem 1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        flexWrap: 'wrap',
                        marginBottom: '0.25rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <Sparkles size={16} className="text-sky-400" />
                        <span style={{ fontSize: '0.8rem', color: '#cbd5e1' }}>
                          {tc.preferAiBanner}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onSwitchToAi}
                        className="btn btn-secondary"
                        style={{
                          padding: '0.35rem 0.75rem',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          color: '#38bdf8',
                          border: '1px solid rgba(56, 189, 248, 0.35)',
                          background: 'rgba(56, 189, 248, 0.1)',
                        }}
                      >
                        {tc.useAiAssistant}
                      </button>
                    </div>
                  )}

                  <p className="wizard-col-full" style={{ color: '#94a3b8', fontSize: '0.82rem', marginBottom: '0.25rem', lineHeight: '1.5' }}>
                    {ts.step3Intro}
                  </p>

                  {/* Marketing Strategy */}
                  <div className="wizard-col-full">
                    {renderFloatingField({
                      label: ts.fields.marketing_details.label,
                      name: 'marketing_details',
                      isCustom: true,
                      helperText: ts.fields.marketing_details.helper,
                      children: (
                        <NarrativeTextarea
                          id="marketing_details"
                          name="marketing_details" 
                          value={formData.marketing_details} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          rows={3}
                          placeholder={ts.fields.marketing_details.placeholder}
                          examples={ts.fields.marketing_details.examples}
                        />
                      )
                    })}
                  </div>

                  {/* Competitor Context */}
                  <div className="wizard-col-full">
                    {renderFloatingField({
                      label: ts.fields.competitor_information.label,
                      name: 'competitor_information',
                      isCustom: true,
                      helperText: ts.fields.competitor_information.helper,
                      children: (
                        <NarrativeTextarea
                          id="competitor_information"
                          name="competitor_information" 
                          value={formData.competitor_information} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          rows={3}
                          placeholder={ts.fields.competitor_information.placeholder}
                          examples={ts.fields.competitor_information.examples}
                        />
                      )
                    })}
                  </div>

                  {/* Financial Outlook */}
                  <div className="wizard-col-full">
                    {renderFloatingField({
                      label: ts.fields.financial_overview.label,
                      name: 'financial_overview',
                      isCustom: true,
                      helperText: ts.fields.financial_overview.helper,
                      children: (
                        <NarrativeTextarea
                          id="financial_overview"
                          name="financial_overview" 
                          value={formData.financial_overview} 
                          onChange={handleChange}
                          onBlur={handleBlur}
                          rows={3}
                          placeholder={ts.fields.financial_overview.placeholder}
                          examples={ts.fields.financial_overview.examples}
                        />
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Modal Footer Actions */}
            <div className="fullscreen-footer-sticky-clean">
              {/* Footer Left: Step Counter & Required Fields Hint */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>
                  {tc.stepOf(currentStep, 3)}
                </span>

                <span style={{ color: 'rgba(255, 255, 255, 0.15)' }}>•</span>

                {/* Real-time Required Fields Indicator */}
                {currentStep === 1 && (
                  remainingCountStep1 > 0 ? (
                    <span style={{ fontSize: '0.78rem', color: '#fbbf24', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fbbf24' }} />
                      {tc.requiredLeft(remainingCountStep1)}
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.78rem', color: '#34d399', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Check size={13} />
                      {tc.allRequiredComplete}
                    </span>
                  )
                )}

                {currentStep === 2 && (
                  remainingCountStep2 > 0 ? (
                    <span style={{ fontSize: '0.78rem', color: '#fbbf24', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#fbbf24' }} />
                      {tc.requiredLeft(remainingCountStep2)}
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.78rem', color: '#34d399', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Check size={13} />
                      {tc.allRequiredComplete}
                    </span>
                  )
                )}

                {currentStep === 3 && (
                  <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 500 }}>
                    {tc.allFieldsOptional}
                  </span>
                )}
              </div>

              {/* Footer Right: Back & Continue/Submit Buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {currentStep > 1 ? (
                  <button
                    type="button"
                    onClick={() => handlePrevStep(currentStep - 1)}
                    className="btn btn-secondary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem', padding: '0.55rem 1rem' }}
                  >
                    <ArrowLeft size={15} />
                    <span>{tc.back}</span>
                  </button>
                ) : onBack ? (
                  <button
                    type="button"
                    onClick={() => requestClose(true)}
                    className="btn btn-secondary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem', padding: '0.55rem 0.95rem' }}
                  >
                    <RotateCcw size={14} />
                    <span>{tc.backToDashboard}</span>
                  </button>
                ) : null}

                {currentStep === 1 && (
                  <button
                    type="button"
                    onClick={handleNextStep1}
                    className="btn btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.65rem 1.25rem' }}
                  >
                    <span>{tc.continueBtn}</span>
                    <ArrowRight size={15} />
                  </button>
                )}

                {currentStep === 2 && (
                  <button
                    type="button"
                    onClick={handleNextStep2}
                    className="btn btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.65rem 1.25rem' }}
                  >
                    <span>{tc.continueBtn}</span>
                    <ArrowRight size={15} />
                  </button>
                )}

                {currentStep === 3 && (
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', minWidth: '180px', padding: '0.65rem 1.35rem' }}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={16} className="spin" />
                        <span>{ts.submittingLabel}</span>
                      </>
                    ) : (
                      <>
                        <Rocket size={16} />
                        <span>{ts.submitLabel}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Accessible Confirmation Dialog on Discard / Unsaved Changes */}
      <ConfirmDiscardDialog
        isOpen={showConfirmDiscard}
        onKeepEditing={handleDialogKeepEditing}
        onSaveAndClose={handleDialogSaveAndClose}
        onDiscard={handleDialogDiscard}
      />
    </>
  );
}
