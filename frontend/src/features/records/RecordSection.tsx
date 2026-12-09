import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { ApiError, errorMessage, type FieldError } from '../../api/client'
import { listAttachments, listDocuments, type Attachment, type HealthDocument } from '../../api/documents'
import {
  createRecord,
  deleteRecord,
  listRecords,
  updateRecord,
  type RecordItem,
} from '../../api/records'
import { Badge, SourceBadge } from '../../components/Badge'
import { Button } from '../../components/Button'
import { Dialog, useConfirm } from '../../components/Dialog'
import { EmptyState, ErrorNote, Loading } from '../../components/Feedback'
import { useToast } from '../../components/Toast'
import { inputClass } from '../../components/formStyles'
import { Attachments } from '../documents/Attachments'
import type { FieldConfig, ResourceConfig } from './resources'
import { formatDate } from '../../dates'

type Props = {
  profileId: string
  canEdit: boolean
  resource: ResourceConfig
  /** Extra controls for one item, such as a medication's schedule. */
  renderItemExtras?: (item: RecordItem) => ReactNode
}

function emptyForm(resource: ResourceConfig): Record<string, string> {
  return Object.fromEntries(
    resource.fields.map((field) => [
      field.name,
      field.type === 'select' ? (field.options?.[0]?.value ?? '') : '',
    ]),
  )
}

function formFrom(resource: ResourceConfig, item: RecordItem): Record<string, string> {
  return Object.fromEntries(
    resource.fields.map((field) => [field.name, displayValue(item[field.name], field) ?? '']),
  )
}

/** A time arrives as 08:30. A missing value is null, and stays distinct from an empty string. */
export function displayValue(value: unknown, field: FieldConfig): string | null {
  if (value === null || value === undefined || value === '') {
    return null
  }
  if (field.type === 'time') {
    return String(value).slice(0, 5)
  }
  return field.type === 'date' ? formatDate(String(value)) : String(value)
}

export function titleOf(resource: ResourceConfig, item: RecordItem): string {
  const title = item[resource.titleField]
  return title ? String(title) : (resource.fallbackTitle ?? resource.singular)
}

function optionLabel(field: FieldConfig, value: string): string {
  return field.options?.find((option) => option.value === value)?.label ?? value
}

const iconButton =
  'grid size-9 place-items-center rounded-control text-muted transition-colors hover:bg-raised hover:text-strong'

export function RecordSection({ profileId, canEdit, resource, renderItemExtras }: Props) {
  const [items, setItems] = useState<RecordItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [revision, setRevision] = useState(0)
  const [editing, setEditing] = useState<RecordItem | 'new' | null>(null)
  const [confirm, confirmDialog] = useConfirm()
  const toast = useToast()
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const recordType = resource.recordType

  useEffect(() => {
    let ignore = false
    Promise.all([
      listRecords(profileId, resource.path),
      recordType ? listAttachments(profileId, recordType) : Promise.resolve([]),
    ]).then(
      ([page, attached]) => {
        if (!ignore) {
          setItems(page.items)
          setAttachments(attached)
        }
      },
      (failure) => {
        if (!ignore) {
          setError(errorMessage(failure))
        }
      },
    )
    return () => {
      ignore = true
    }
  }, [profileId, resource.path, recordType, revision])

  function reload() {
    setEditing(null)
    setRevision((current) => current + 1)
  }

  async function handleDelete(item: RecordItem) {
    const confirmed = await confirm({
      title: `Delete this ${resource.singular}?`,
      message: `${titleOf(resource, item)} will be permanently deleted. This can't be undone.`,
      confirmLabel: 'Delete',
    })
    if (!confirmed) {
      return
    }
    setError(null)
    try {
      await deleteRecord(profileId, resource.path, item.id)
      toast('Deleted')
      reload()
    } catch (failure) {
      setError(errorMessage(failure))
    }
  }

  const addButton = canEdit && (
    <Button icon={Plus} onClick={() => setEditing('new')}>
      Add {resource.singular}
    </Button>
  )
  const headingId = `records-${resource.path}`
  const detailFields = resource.fields.filter((field) => field.name !== resource.titleField && field.type !== 'select')
  const statusFields = resource.fields.filter((field) => field.type === 'select')

  return (
    <section aria-labelledby={headingId} className="rounded-card border border-line bg-surface shadow-card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-t-card border-b border-line bg-care-panel px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <h2 id={headingId} className="text-lg font-semibold tracking-tight text-strong">
            {resource.title}
          </h2>
          {items && items.length > 0 && (
            <span className="rounded-md bg-raised px-1.5 text-xs font-medium text-body tabular-nums">{items.length}</span>
          )}
        </div>
        {addButton}
      </div>
      <div className="px-4 pb-4 sm:px-5 sm:pb-5">
        {confirmDialog}
        <ErrorNote message={error} />
        {!items && !error && <Loading />}
        {items && items.length === 0 && (
          <EmptyState title="None recorded">
            This doesn't mean there are none, only that nothing has been entered.
          </EmptyState>
        )}
        {items && items.length > 0 && (
          <ul className="divide-y divide-line">
            {items.map((item) => {
              const title = titleOf(resource, item)
              const recorded = detailFields.filter((field) => displayValue(item[field.name], field) !== null)
              const missing = detailFields.filter((field) => displayValue(item[field.name], field) === null)
              return (
                <li key={item.id} className="py-4 first:pt-2 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1.5">
                      <h3 className="font-semibold break-words text-strong">{title}</h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        {statusFields.map((field) => {
                          const value = displayValue(item[field.name], field)
                          return value === null ? null : <Badge key={field.name}>{optionLabel(field, value)}</Badge>
                        })}
                        {resource.hasProvenance && (
                          <SourceBadge
                            quiet
                            sourceType={item.sourceType}
                            sourceDocumentDeletedAt={item.sourceDocumentDeletedAt}
                          />
                        )}
                      </div>
                    </div>
                    {canEdit && (
                      <div className="-mt-1 -mr-2 flex shrink-0 gap-0.5">
                        <button
                          type="button"
                          aria-label={`Edit ${title}`}
                          title="Edit"
                          onClick={() => setEditing(item)}
                          className={iconButton}
                        >
                          <Pencil aria-hidden="true" className="size-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${title}`}
                          title="Delete"
                          onClick={() => void handleDelete(item)}
                          className={`${iconButton} hover:bg-danger-bg hover:text-danger`}
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  {recorded.length > 0 && (
                    <dl className="mt-3 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                      {recorded.map((field) => (
                        <div
                          key={field.name}
                          className={field.type === 'textarea' ? 'sm:col-span-2 lg:col-span-3' : undefined}
                        >
                          <dt className="text-xs text-muted">{field.label}</dt>
                          <dd className="mt-0.5 break-words whitespace-pre-line text-strong tabular-nums">
                            {displayValue(item[field.name], field)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {missing.length > 0 && (
                    <p className="mt-2 text-xs text-muted">
                      Not recorded: {missing.map((field) => field.label).join(' · ')}
                    </p>
                  )}
                  {recordType && (
                    <Attachments
                      profileId={profileId}
                      recordType={recordType}
                      recordId={item.id}
                      recordTitle={title}
                      attachments={attachments.filter((attachment) => attachment.recordId === item.id)}
                      canEdit={canEdit}
                      onChanged={() => setRevision((current) => current + 1)}
                    />
                  )}
                  {renderItemExtras?.(item)}
                </li>
              )
            })}
          </ul>
        )}
      </div>
      <Dialog
        open={canEdit && editing !== null}
        title={
          editing === 'new'
            ? `Add ${resource.singular}`
            : `Edit ${editing ? titleOf(resource, editing) : resource.singular}`
        }
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <RecordForm
            key={editing === 'new' ? 'new' : editing.id}
            profileId={profileId}
            resource={resource}
            item={editing === 'new' ? null : editing}
            onSaved={() => {
              toast('Saved')
              reload()
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>
    </section>
  )
}

function RecordForm({
  profileId,
  resource,
  item,
  onSaved,
  onCancel,
}: {
  profileId: string
  resource: ResourceConfig
  item: RecordItem | null
  onSaved: () => void
  onCancel: () => void
}) {
  const [values, setValues] = useState(() => (item ? formFrom(resource, item) : emptyForm(resource)))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([])
  const [sourceDocumentId, setSourceDocumentId] = useState('')
  const [documents, setDocuments] = useState<HealthDocument[]>([])
  // Provenance is set when a record is created, and can't change afterwards.
  const offersSource = resource.hasProvenance && item === null

  useEffect(() => {
    if (!offersSource) {
      return
    }
    let ignore = false
    // Without the list, the record is simply user reported, so a failure here needs no message.
    listDocuments(profileId).then(
      (page) => {
        if (!ignore) {
          setDocuments(page.items)
        }
      },
      () => {},
    )
    return () => {
      ignore = true
    }
  }, [profileId, offersSource])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setFieldErrors([])
    // A blank optional field is unknown, so it's sent as null rather than an empty string.
    const body: Record<string, unknown> = Object.fromEntries(
      Object.entries(values).map(([name, value]) => {
        const field = resource.fields.find((candidate) => candidate.name === name)
        if (value === '') {
          return [name, null]
        }
        return [name, field?.type === 'number' ? Number(value) : value]
      }),
    )
    if (offersSource && sourceDocumentId) {
      body.sourceDocumentId = sourceDocumentId
    }
    try {
      if (item) {
        await updateRecord(profileId, resource.path, item.id, { ...body, version: item.version })
      } else {
        await createRecord(profileId, resource.path, body)
      }
      onSaved()
    } catch (failure) {
      if (failure instanceof ApiError && failure.fieldErrors.length > 0) {
        setFieldErrors(failure.fieldErrors)
      } else {
        setError(errorMessage(failure))
      }
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {resource.hint && <p className="text-sm text-body">{resource.hint}</p>}
      {resource.fields.map((field) => {
        const shared = {
          className: inputClass,
          value: values[field.name],
          required: field.required,
          maxLength: field.maxLength,
          onChange: (event: { target: { value: string } }) =>
            setValues((current) => ({ ...current, [field.name]: event.target.value })),
        }
        const fieldError = fieldErrors.find((candidate) => candidate.field === field.name)
        return (
          <label key={field.name} className="block text-sm font-medium text-strong">
            {field.label}
            {!field.required && field.type !== 'select' && ' (optional)'}
            {field.type === 'textarea' ? (
              <textarea rows={3} {...shared} />
            ) : field.type === 'select' ? (
              <select
                className={shared.className}
                value={shared.value}
                required={shared.required}
                onChange={shared.onChange}
              >
                {field.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.type ?? 'text'}
                step={field.type === 'number' ? 'any' : undefined}
                {...shared}
              />
            )}
            {fieldError && <span className="mt-1 block font-normal text-danger">{fieldError.message}</span>}
          </label>
        )
      })}
      {offersSource && documents.length > 0 && (
        <label className="block text-sm font-medium text-strong">
          Source
          <select
            className={inputClass}
            value={sourceDocumentId}
            onChange={(event) => setSourceDocumentId(event.target.value)}
          >
            <option value="">Entered by me (user reported)</option>
            {documents.map((document) => (
              <option key={document.id} value={document.id}>
                From document: {document.description ?? document.originalFilename}
              </option>
            ))}
          </select>
        </label>
      )}
      <ErrorNote message={error} />
      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <Button size="md" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="md" busy={busy}>
          Save
        </Button>
      </div>
    </form>
  )
}
