'use client'

import { FC, useState, useEffect } from 'react'
import { useController, Control } from 'react-hook-form'
import { z } from 'zod'
import { CategorySchema } from '@/lib/schemas/category.schema'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import Image from 'next/image'
import { Card } from '@/components/ui/card'
import { ImageUp } from 'lucide-react'

interface ImageUploadProps {
  control: Control<z.infer<typeof CategorySchema>>
  name: 'iconUrl'
  initialImageUrl?: string
}

export const ImageUpload: FC<ImageUploadProps> = ({
  control,
  name,
  initialImageUrl,
}) => {
  const { field } = useController({
    name,
    control,
  })
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialImageUrl || null)

  useEffect(() => {
    if (field.value instanceof File) {
      const url = URL.createObjectURL(field.value)
      setPreviewUrl(url)
      return () => URL.revokeObjectURL(url)
    } else if (typeof field.value === 'string') {
      setPreviewUrl(field.value)
    } else {
      setPreviewUrl(null)
    }
  }, [field.value])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    field.onChange(file)
  }

  return (
    <FormField
      control={control}
      name={name}
      render={() => (
        <FormItem>
          <FormLabel>Icon</FormLabel>
          <FormControl>
            <Input type="file" onChange={handleFileChange} />
          </FormControl>
          {previewUrl ? (
            <div className="relative h-32 w-32 rounded-md overflow-hidden">
              <Image
                src={previewUrl}
                alt="Image Preview"
                layout="fill"
                objectFit="cover"
              />
            </div>
          ) : (
            <Card className="h-32 w-32 flex items-center justify-center">
              <ImageUp className="h-16 w-16 text-muted-foreground" />
            </Card>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
