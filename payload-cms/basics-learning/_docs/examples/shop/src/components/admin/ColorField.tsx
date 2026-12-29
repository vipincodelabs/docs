'use client'
import { FieldError, FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientProps } from 'payload'

export function ColorField({ field, path }: TextFieldClientProps) {
  const { value, setValue, showError } = useField<string>({ path })
  return (
    <div className="field-type" style={{ position: 'relative' }}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <FieldError path={path} showError={showError} />
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <input
          aria-label="Pick a colour"
          onChange={(event) => setValue(event.target.value)}
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(value ?? '') ? value : '#000000'}
        />
        <input
          id={`field-${path}`}
          onChange={(event) => setValue(event.target.value)}
          type="text"
          value={value ?? ''}
        />
      </div>
    </div>
  )
}
