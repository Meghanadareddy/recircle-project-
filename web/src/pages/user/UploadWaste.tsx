import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  Recycle01Icon,
  PackageIcon,
  Camera01Icon,
  Location01Icon,
  SecurityCheckIcon,
  CheckmarkCircle02Icon,
} from 'hugeicons-react';

import { useCreateWasteListing, useUploadWasteImages } from '../../hooks/useWaste';
import { UploadStepper } from '../../components/upload/UploadStepper';
import type { StepItem } from '../../components/upload/UploadStepper';
import { CategorySelector } from '../../components/upload/CategorySelector';
import type { Category } from '../../components/upload/CategorySelector';
import { WasteDetailsForm } from '../../components/upload/WasteDetailsForm';
import type { WasteDetailsFormData } from '../../components/upload/WasteDetailsForm';
import { ImageUploader } from '../../components/upload/ImageUploader';
import type { LocalImageFile } from '../../components/upload/ImageUploader';
import { LocationPicker } from '../../components/upload/LocationPicker';
import type { PickupLocationData } from '../../components/upload/LocationPicker';
import { ReviewSummary } from '../../components/upload/ReviewSummary';
import { UploadProgress } from '../../components/upload/UploadProgress';
import { SubmissionSuccess } from '../../components/upload/SubmissionSuccess';
import { DraftRecovery } from '../../components/upload/DraftRecovery';

const DRAFT_KEY = 'recircle_upload_waste_draft';

const STEPS: StepItem[] = [
  { id: 1, label: 'Category', shortLabel: 'Cat', description: 'Select material', icon: Recycle01Icon },
  { id: 2, label: 'Details', shortLabel: 'Det', description: 'Weight & info', icon: PackageIcon },
  { id: 3, label: 'Images', shortLabel: 'Img', description: 'Photo inspection', icon: Camera01Icon },
  { id: 4, label: 'Location', shortLabel: 'Loc', description: 'Pickup address', icon: Location01Icon },
  { id: 5, label: 'Review', shortLabel: 'Rev', description: 'Verify listing', icon: SecurityCheckIcon },
  { id: 6, label: 'Submit', shortLabel: 'Sub', description: 'Publish & Earn', icon: CheckmarkCircle02Icon },
];

export const UploadWaste: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [hasDraft, setHasDraft] = useState<boolean>(false);

  // Form state across wizard steps
  const [category, setCategory] = useState<Category | null>(null);
  const [details, setDetails] = useState<WasteDetailsFormData | null>(null);
  const [images, setImages] = useState<LocalImageFile[]>([]);
  const [location, setLocation] = useState<PickupLocationData | null>(null);

  // Submit & Upload progress state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadStatusText, setUploadStatusText] = useState<string>('');
  const [createdListingId, setCreatedListingId] = useState<number | null>(null);
  const [draftListingId, setDraftListingId] = useState<number | null>(null);

  const createMutation = useCreateWasteListing();
  const uploadImagesMutation = useUploadWasteImages();

  // 1. Check for draft in localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        setHasDraft(true);
      }
    } catch (err) {
      console.warn('Draft check notice:', err);
    }
  }, []);

  // 2. Save draft to localStorage whenever wizard state changes
  useEffect(() => {
    if (createdListingId) return; // Do not save after submission
    if (category || details || location) {
      try {
        const draftData = {
          currentStep,
          completedSteps,
          category,
          details,
          location,
          timestamp: Date.now(),
        };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draftData));
      } catch (err) {
        console.warn('Save draft notice:', err);
      }
    }
  }, [currentStep, completedSteps, category, details, location, createdListingId]);

  // Restore draft
  const handleRestoreDraft = () => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.details) setDetails(parsed.details);
        if (parsed.location) setLocation(parsed.location);
        if (parsed.completedSteps) setCompletedSteps(parsed.completedSteps);
        if (parsed.currentStep) setCurrentStep(parsed.currentStep);
        toast.success('Listing draft restored successfully!');
      }
    } catch (err) {
      toast.error('Failed to restore draft.');
    } finally {
      setHasDraft(false);
    }
  };

  // Discard draft
  const handleDiscardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setHasDraft(false);
    toast.success('Draft discarded.');
  };

  // Step 1: Select Category
  const handleSelectCategory = (cat: Category) => {
    setCategory(cat);
    if (!completedSteps.includes(1)) {
      setCompletedSteps((prev) => [...prev, 1]);
    }
    setCurrentStep(2);
  };

  // Step 2: Waste Details
  const handleNextDetails = (formData: WasteDetailsFormData) => {
    setDetails(formData);
    if (!completedSteps.includes(2)) {
      setCompletedSteps((prev) => [...prev, 2]);
    }
    setCurrentStep(3);
  };

  // Step 3: Images
  const handleNextImages = () => {
    if (!completedSteps.includes(3)) {
      setCompletedSteps((prev) => [...prev, 3]);
    }
    setCurrentStep(4);
  };

  // Step 4: Location
  const handleNextLocation = (locData: PickupLocationData) => {
    setLocation(locData);
    if (!completedSteps.includes(4)) {
      setCompletedSteps((prev) => [...prev, 4]);
    }
    setCurrentStep(5);
  };

  // Navigation handlers
  const handleStepClick = (stepId: number) => {
    setCurrentStep(stepId);
  };

  const handleEditStep = (stepId: number) => {
    setCurrentStep(stepId);
  };

  // Step 6: Final Submit & Image Upload Execution
  const handleSubmitListing = async () => {
    if (!category || !details || !location) {
      const missingMsg = 'Please complete all required steps before submitting.';
      setSubmitError(missingMsg);
      toast.error(missingMsg);
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    setCurrentStep(6);
    setUploadProgress(15);
    setUploadStatusText('Creating waste listing entry in backend database...');

    try {
      let listingId = draftListingId;

      if (!listingId) {
        let normalizedKg = details.estimated_weight_kg;
        if (details.unit === 'LBS') normalizedKg = Number((normalizedKg * 0.453592).toFixed(2));
        if (details.unit === 'TONS') normalizedKg = Number((normalizedKg * 1000).toFixed(2));

        // 1. POST /api/v1/waste
        const payload = {
          category_id: category.id,
          title: details.title,
          description: details.description,
          quantity_kg: normalizedKg,
          quantity_unit: details.unit === 'PIECES' ? 'pieces' : 'kg',
          pickup_address: location.pickup_address,
          pickup_city: location.pickup_city,
          pickup_state: location.pickup_state,
          pickup_pincode: location.pickup_pincode,
          pickup_latitude: location.pickup_latitude,
          pickup_longitude: location.pickup_longitude,
          notes: details.notes || '',
        };

        const listingResponse = await createMutation.mutateAsync(payload);
        listingId = listingResponse.id;
        setDraftListingId(listingId);
      }

      setUploadProgress(45);
      setUploadStatusText('Listing initialized! Preparing inspection photos...');

      // 2. Upload Images if attached
      if (images.length > 0 && listingId) {
        const rawFiles = images.map((img) => img.file);
        setUploadProgress(70);
        setUploadStatusText(`Uploading ${rawFiles.length} inspection photos...`);

        await uploadImagesMutation.mutateAsync({ id: listingId, files: rawFiles });
      }

      setCreatedListingId(listingId);
      setDraftListingId(null);
      setUploadProgress(100);
      setUploadStatusText('Upload complete!');

      // Remove draft upon successful submission
      localStorage.removeItem(DRAFT_KEY);
      toast.success('Waste listing published successfully!');
    } catch (err: unknown) {
      console.error('Listing creation error:', err);
      const axiosErr = err as {
        response?: { data?: { message?: string; detail?: string; errors?: Array<{ message?: string }> } };
        message?: string;
      };
      const detailMsg = axiosErr.response?.data?.errors?.[0]?.message || axiosErr.response?.data?.detail;
      const msg = axiosErr.response?.data?.message || detailMsg || axiosErr.message || 'Listing creation failed.';
      setSubmitError(msg);
      toast.error(msg);
      setCurrentStep(5); // Return to review step on failure
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUploadAnother = () => {
    setCategory(null);
    setDetails(null);
    setImages([]);
    setLocation(null);
    setCompletedSteps([]);
    setCreatedListingId(null);
    setDraftListingId(null);
    setSubmitError(null);
    setCurrentStep(1);
  };

  return (
    <div className="min-h-screen bg-zinc-50/50 dark:bg-zinc-950 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
              ReCircle Enterprise Portal
            </span>
            <h1 className="text-2xl md:text-3xl font-black text-zinc-900 dark:text-white tracking-tight">
              Create Waste Listing Wizard
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400 bg-white dark:bg-zinc-900 px-3 py-1.5 rounded-sm border border-zinc-200 dark:border-zinc-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>OpenStreetMap Nominatim Geocoding Active</span>
          </div>
        </div>

        {/* Draft Recovery Banner */}
        {hasDraft && currentStep === 1 && (
          <DraftRecovery onRestore={handleRestoreDraft} onDiscard={handleDiscardDraft} />
        )}

        {/* Wizard Stepper Header */}
        {!createdListingId && (
          <UploadStepper
            steps={STEPS}
            currentStep={currentStep}
            completedSteps={completedSteps}
            onStepClick={handleStepClick}
          />
        )}

        {/* Wizard Step Content Box */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-sm p-6 md:p-8 shadow-sm">
          <AnimatePresence mode="wait">
            {/* Step 1: Category Selection */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <CategorySelector
                  selectedCategoryId={category?.id || null}
                  onSelectCategory={handleSelectCategory}
                />
              </motion.div>
            )}

            {/* Step 2: Waste Information */}
            {currentStep === 2 && category && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <WasteDetailsForm
                  selectedCategory={category}
                  defaultValues={details || undefined}
                  onNext={handleNextDetails}
                  onBack={() => setCurrentStep(1)}
                />
              </motion.div>
            )}

            {/* Step 3: Photo Upload */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <ImageUploader
                  images={images}
                  onChangeImages={setImages}
                  onNext={handleNextImages}
                  onBack={() => setCurrentStep(2)}
                />
              </motion.div>
            )}

            {/* Step 4: Pickup Location */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <LocationPicker
                  defaultValues={location || undefined}
                  onNext={handleNextLocation}
                  onBack={() => setCurrentStep(3)}
                />
              </motion.div>
            )}

            {/* Step 5: Review Summary */}
            {currentStep === 5 && category && details && location && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <ReviewSummary
                  category={category}
                  details={details}
                  images={images}
                  location={location}
                  onEditStep={handleEditStep}
                  onSubmit={handleSubmitListing}
                  onBack={() => setCurrentStep(4)}
                  isSubmitting={isSubmitting}
                  submitError={submitError}
                />
              </motion.div>
            )}

            {/* Step 6: Submit & Upload Progress / Success */}
            {currentStep === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                {createdListingId && uploadProgress >= 100 ? (
                  <SubmissionSuccess
                    listingId={createdListingId}
                    title={details?.title || ''}
                    categoryName={category?.name || ''}
                    weightKg={details?.estimated_weight_kg || 0}
                    unit={details?.unit || 'KG'}
                    estimatedPoints={Math.round(
                      ((details?.unit === 'LBS'
                        ? (details?.estimated_weight_kg || 0) * 0.453592
                        : details?.unit === 'TONS'
                        ? (details?.estimated_weight_kg || 0) * 1000
                        : details?.estimated_weight_kg || 0)) *
                        Number(category?.reward_rate_per_kg ?? category?.reward_rate ?? 100)
                    )}
                    onUploadAnother={handleUploadAnother}
                  />
                ) : (
                  <UploadProgress
                    images={images}
                    currentProgress={uploadProgress}
                    statusText={uploadStatusText}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default UploadWaste;
