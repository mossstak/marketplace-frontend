'use client'

import { useState } from 'react'
import axios from 'axios'
import { api } from '@/api/api'
import { useSellerImagePicker } from '@/hooks/useSellerImagePicker'
import { UploadedImageGallery } from '@/components/images/UploadedImageGallery'
import { NewUploadPicker } from '@/components/images/NewUploadPicker'
import { PrimaryImageSelector } from '@/components/images/PrimaryImageSelector'
import { COFFEE_PROCESSES, ROAST_LEVELS } from '@/lib/coffee'

type CreateVariantForm = {
  size: string
  price: string
  quantity: string
}

type ApiErrorBody = { message?: string }

export default function Page () {
  const categoryOptions = [
    { label: 'Coffee Beans', key: 'CoffeeBeans', value: 1 },
    { label: 'Grinder', key: 'Grinder', value: 2 },
    { label: 'Espresso Machine', key: 'EspressoMachine', value: 3 },
    { label: 'Barista Tools', key: 'BaristaTools', value: 4 },
    { label: 'Misc', key: 'Misc', value: 5 },
  ]

  const [form, setForm] = useState({
    productName: '',
    productDescription: '',
    category: '',
    roastLevel: '',
    coffeeProcess: '',
    origin: '',
    region: '',
    producer: '',
    varietal: '',
    altitudeValue: '',
    tastingNotes: '',
    roastDate: '',
  })

  const [variants, setVariants] = useState<CreateVariantForm[]>([
    { size: '', price: '', quantity: '' },
  ])

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const {
    uploadedImages,
    selectedUploadedImageIds,
    imageFiles,
    loadingUploaded,
    uploadedLoadError,
    imageUploading,
    imageError,
    primaryImageChoice,
    setPrimaryImageChoice,
    setNewImageFiles,
    toggleUploadedImageSelection,
    prepareSubmissionImages,
    resetImagePicker,
    deleteUploadedImage,
    deletingImageId,
  } = useSellerImagePicker()

  const normalizeCategory = (value: string) =>
    value.toLowerCase().replace(/[^a-z]/g, '')

  const resolveCategory = (value: string) => {
    const normalized = normalizeCategory(value)
    const match = categoryOptions.find(
      (c) =>
        normalizeCategory(c.label) === normalized ||
        normalizeCategory(c.key) === normalized,
    )
    return match?.value ?? null
  }

  const updateVariant = (
    index: number,
    key: keyof CreateVariantForm,
    value: string,
  ) => {
    setVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [key]: value } : v)),
    )
  }

  const addVariant = () => {
    if (variants.length >= 6) return
    setVariants((prev) => [...prev, { size: '', price: '', quantity: '' }])
  }

  const removeVariant = (index: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== index))
  }

  const resetForm = () => {
    setForm({
      productName: '',
      productDescription: '',
      category: '',
      roastLevel: '',
      coffeeProcess: '',
      origin: '',
      region: '',
      producer: '',
      varietal: '',
      altitudeValue: '',
      tastingNotes: '',
      roastDate: '',
    })
    setVariants([{ size: '', price: '', quantity: '' }])
    resetImagePicker()
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const resolvedCategory = resolveCategory(form.category)
    const altitudeValue = Number(form.altitudeValue)

    if (!form.productName.trim()) {
      setError('Product name is required.')
      return
    }

    if (!resolvedCategory) {
      setError('Choose a category.')
      return
    }

    if (
      !form.roastLevel.trim() ||
      !form.coffeeProcess.trim() ||
      !form.origin.trim() ||
      !form.region.trim()
    ) {
      setError('Roast level, coffee process, origin and region are required.')
      return
    }

    if (!form.producer.trim() || !form.varietal.trim()) {
      setError('Producer and varietal are required.')
      return
    }

    if (!form.roastDate) {
      setError('Roast date is required.')
      return
    }

    if (!Number.isFinite(altitudeValue) || altitudeValue <= 0) {
      setError('Altitude must be a positive number.')
      return
    }

    if (variants.length === 0) {
      setError('At least one variant is required.')
      return
    }

    const mappedVariants = variants.map((v) => ({
      Size: v.size.trim(),
      Price: Number(v.price),
      Quantity: Number(v.quantity),
    }))

    if (mappedVariants.some((v) => !v.Size)) {
      setError('Each variant needs a size.')
      return
    }

    if (mappedVariants.some((v) => !Number.isFinite(v.Price) || v.Price < 0)) {
      setError('Each variant needs a price of £0.00 or more.')
      return
    }

    if (
      mappedVariants.some((v) => !Number.isInteger(v.Quantity) || v.Quantity < 0)
    ) {
      setError('Each variant needs a whole-number stock of 0 or more.')
      return
    }

    const roastDateUtc = new Date(`${form.roastDate}T00:00:00Z`).toISOString()

    let imageIds: number[] = []
    let primaryImageId: number | null = null

    try {
      const prepared = await prepareSubmissionImages()
      imageIds = prepared.imageIds
      primaryImageId = prepared.primaryImageId
    } catch (imagePrepareError: unknown) {
      const msg =
        imagePrepareError instanceof Error
          ? imagePrepareError.message
          : 'Image upload failed.'
      setError(msg)
      return
    }

    const payload = {
      ProductName: form.productName.trim(),
      ProductDescription: form.productDescription.trim(),
      Category: resolvedCategory,
      RoastLevelName: form.roastLevel.trim(),
      CoffeeProcessName: form.coffeeProcess.trim(),
      OriginName: form.origin.trim(),
      RegionName: form.region.trim(),
      ProducerName: form.producer.trim(),
      VarietalName: form.varietal.trim(),
      AltitudeValue: altitudeValue,
      TastingNotes: form.tastingNotes.trim(),
      RoastDate: roastDateUtc,
      Variants: mappedVariants,
      ImageIds: imageIds,
      PrimaryImageId: primaryImageId,
    }

    try {
      setSaving(true)
      await api.post('/Product/addproduct', payload)
      setSuccess('Product created.')
      resetForm()
    } catch (e: unknown) {
      const msg = axios.isAxiosError<ApiErrorBody>(e)
        ? (e.response?.data?.message ?? e.message)
        : e instanceof Error
          ? e.message
          : 'Failed to create product.'
      setError(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="border border-border p-4 sm:p-6 rounded-xl bg-card text-card-foreground shadow-xs max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl text-foreground mb-1">Add Products</h1>
        <p className="text-sm text-muted-foreground">Add a product to your shopfront.</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Product Name</span>
            <input
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              value={form.productName}
              onChange={(e) =>
                setForm((f) => ({ ...f, productName: e.target.value }))
              }
              placeholder="Ethiopia Yirgacheffe"
              required
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Category</span>
            <select
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-ring transition"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              required
              >
                <option value="" disabled>
                  Choose a category
                </option>
                {categoryOptions.map((c) => (
                  <option key={c.value} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-foreground">Product Description</span>
          <textarea
            className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
            rows={3}
            value={form.productDescription}
            onChange={(e) =>
              setForm((f) => ({ ...f, productDescription: e.target.value }))
            }
            placeholder="Tasting notes, origin, and roast profile…"
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Roast Level</span>
            <select
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-ring transition"
              value={form.roastLevel}
              onChange={(e) => setForm((f) => ({ ...f, roastLevel: e.target.value }))}
              required
              >
                <option value="" disabled>
                  Choose a roast level
                </option>
                {ROAST_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Coffee Process</span>
            <select
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-ring transition"
              value={form.coffeeProcess}
              onChange={(e) =>
                setForm((f) => ({ ...f, coffeeProcess: e.target.value }))
              }
              required
              >
                <option value="" disabled>
                  Choose a process
                </option>
                {COFFEE_PROCESSES.map((process) => (
                  <option key={process} value={process}>
                    {process}
                  </option>
                ))}
              </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Origin</span>
            <input
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              value={form.origin}
              onChange={(e) => setForm((f) => ({ ...f, origin: e.target.value }))}
              placeholder="Ethiopia"
              required
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Region</span>
            <input
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              value={form.region}
              onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
              placeholder="Sidamo"
              required
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Producer</span>
            <input
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              value={form.producer}
              onChange={(e) => setForm((f) => ({ ...f, producer: e.target.value }))}
              placeholder="Bekele Estate"
              required
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Varietal</span>
            <input
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              value={form.varietal}
              onChange={(e) => setForm((f) => ({ ...f, varietal: e.target.value }))}
              placeholder="Heirloom"
              required
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Altitude (MASL)</span>
            <input
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              type="number"
              inputMode="numeric"
              min={1}
              value={form.altitudeValue}
              onChange={(e) =>
                setForm((f) => ({ ...f, altitudeValue: e.target.value }))
              }
              placeholder="2000"
              required
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Tasting Notes</span>
            <input
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              value={form.tastingNotes}
              onChange={(e) =>
                setForm((f) => ({ ...f, tastingNotes: e.target.value }))
              }
              placeholder="Citrus, floral, honey"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-foreground">Roast Date</span>
            <input
              className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
              type="date"
              value={form.roastDate}
              onChange={(e) => setForm((f) => ({ ...f, roastDate: e.target.value }))}
              required
            />
          </label>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-base text-foreground">Variants</h4>
            <button
              type="button"
              className="rounded-lg border border-border bg-muted hover:bg-muted/80 text-foreground h-10 px-4 text-sm font-semibold transition cursor-pointer disabled:opacity-50"
              onClick={addVariant}
              disabled={variants.length >= 6}
            >
              + Add Variant
            </button>
          </div>

          <div className="space-y-2">
            {variants.map((variant, index) => (
              <div key={index} className="grid gap-3 md:grid-cols-4 items-end">
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-foreground">Size</span>
                  <input
                    className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
                    placeholder="250g"
                    maxLength={30}
                    value={variant.size}
                    onChange={(e) => updateVariant(index, 'size', e.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-foreground">Price (£)</span>
                  <input
                    className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm tabular-nums placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    placeholder="9.50"
                    value={variant.price}
                    onChange={(e) => updateVariant(index, 'price', e.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-foreground">Stock</span>
                  <input
                    className="h-11 rounded-md border border-input bg-card text-foreground px-3 text-base sm:text-sm tabular-nums placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    placeholder="50"
                    value={variant.quantity}
                    onChange={(e) => updateVariant(index, 'quantity', e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className="h-11 rounded-lg bg-destructive/10 hover:bg-destructive/20 text-destructive border border-destructive/30 px-4 text-sm font-semibold transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => removeVariant(index)}
                  disabled={variants.length === 1}
                  aria-label={`Remove variant ${index + 1}`}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5 bg-muted/40 p-4 sm:p-5 rounded-xl border border-border">
          <UploadedImageGallery
            uploadedImages={uploadedImages}
            selectedImageIds={selectedUploadedImageIds}
            loading={loadingUploaded}
            error={uploadedLoadError}
            deletingImageId={deletingImageId}
            onToggle={toggleUploadedImageSelection}
            onDelete={deleteUploadedImage}
          />

          <hr className="border-border" />

          <NewUploadPicker
            imageFiles={imageFiles}
            imageError={imageError}
            onFilesChange={setNewImageFiles}
          />

          <PrimaryImageSelector
            uploadedImages={uploadedImages}
            selectedUploadedImageIds={selectedUploadedImageIds}
            imageFiles={imageFiles}
            primaryImageChoice={primaryImageChoice}
            onChange={setPrimaryImageChoice}
          />

          <hr className="border-border" />
          {error && (
            <div className="p-3.5 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive text-sm font-medium" role="alert">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3.5 rounded-xl border border-success/30 bg-success/10 text-success text-sm font-medium" role="status">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="inline-flex items-center justify-center h-11 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-6 text-base transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={saving || imageUploading}
          >
            {saving || imageUploading ? 'Saving…' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  )
}
