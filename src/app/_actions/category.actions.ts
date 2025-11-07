"use server";

import { revalidatePath } from "next/cache";
import slugify from "slugify";
import type { z } from "zod";
import { CategorySchema } from "@/lib/schemas/category.schema";
import { createClient } from "@/lib/supabase/server";

export async function getAllCategories() {
    const supabase = await createClient();
    const { data, error } = await supabase.from("categories").select("*");

    if (error) {
        console.error("Error fetching categories:", error);
        return [];
    }

    return data;
}

export async function createCategory(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in to create a category." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    return { error: "You are not authorized to create a category." };
  }

  const name = formData.get("name") as string;
  const description = formData.get("description") as string | undefined;
  const imageFile = formData.get("iconUrl") as File | undefined;

  const slug = slugify(name, { lower: true, strict: true });

  const parsedData = CategorySchema.safeParse({
    name,
    slug,
    description,
    iconUrl: imageFile || undefined,
  });

  if (!parsedData.success) {
    return { error: "Invalid data provided." };
  }

  let iconUrl: string | undefined;

  if (imageFile && imageFile.size > 0) {
    const fileExt = imageFile.name.split(".").pop();
    const path = `icons/${slug}-${Date.now()}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("icons")
      .upload(path, imageFile, { upsert: true });

    if (uploadError) {
      console.error("Error uploading image:", uploadError);
      return { error: "Error uploading image." };
    }

    const { data: publicUrlData } = supabase.storage
      .from("icons")
      .getPublicUrl(uploadData.path);

    iconUrl = publicUrlData.publicUrl;
  }

  const { error } = await supabase
    .from("categories")
    .insert({ name, slug, description, iconUrl });

  if (error) {
    console.error("Error creating category:", error);
    return { error: "Database error." };
  }

  revalidatePath("/admin/categories");

  return { success: true };
}

export async function updateCategory(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in to update a category." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    return { error: "You are not authorized to update a category." };
  }

  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const description = formData.get("description") as string | undefined;
  const imageFile = formData.get("iconUrl") as File | undefined;

  const slug = slugify(name, { lower: true, strict: true });

  const parsedData = CategorySchema.safeParse({
    id,
    name,
    slug,
    description,
    iconUrl: imageFile || undefined,
  });

  if (!parsedData.success) {
    return { error: "Invalid data provided." };
  }

  let iconUrl: string | undefined;

  if (imageFile && imageFile.size > 0) {
    const fileExt = imageFile.name.split(".").pop();
    const path = `icons/${slug}-${Date.now()}.${fileExt}`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("icons")
      .upload(path, imageFile, { upsert: true });

    if (uploadError) {
      console.error("Error uploading image:", uploadError);
      return { error: "Error uploading image." };
    }

    const { data: publicUrlData } = supabase.storage
      .from("icons")
      .getPublicUrl(uploadData.path);

    iconUrl = publicUrlData.publicUrl;
  }

  const { error } = await supabase
    .from("categories")
    .update({ name, slug, description, iconUrl })
    .eq("id", id);

  if (error) {
    console.error("Error updating category:", error);
    return { error: "Database error." };
  }

  revalidatePath("/admin/categories");

  return { success: true };
}

export async function deleteCategory(id: string) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return { error: "You must be logged in to delete a category." };
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (profileError || profile?.role !== "admin") {
        return { error: "You are not authorized to delete a category." };
    }

    const { error } = await supabase.from("categories").delete().eq("id", id);

    if (error) {
        return { error: "Database error." };
    }

    revalidatePath("/admin/categories");

    return { success: true };
}
