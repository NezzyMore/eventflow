"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type FC, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import {
    createCategory,
    updateCategory,
} from "@/app/_actions/category.actions";
import { ImageUpload } from "@/app/components/shared/ImageUpload";

import { Button } from "@/components/ui/button";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";

import { Textarea } from "@/components/ui/textarea";

import { CategorySchema } from "@/lib/schemas/category.schema";

import type { Tables } from "@/types/supabase";

interface CategoryDialogProps {
    category?: Tables<"categories">;

    children: React.ReactNode;
}

export const CategoryDialog: FC<CategoryDialogProps> = ({
    children,

    category,
}) => {
    const [open, setOpen] = useState(false);

    const form = useForm<z.infer<typeof CategorySchema>>({
        resolver: zodResolver(CategorySchema),

        defaultValues: {
            name: category?.name || "",

            description: category?.description || "",

            iconUrl: category?.iconUrl || undefined,
        },
    });

    const { isSubmitting } = form.formState;

    const onSubmit = async (values: z.infer<typeof CategorySchema>) => {
        const formData = new FormData();

        formData.append("name", values.name);

        if (values.description)
            formData.append("description", values.description);

        if (values.iconUrl) formData.append("iconUrl", values.iconUrl);

        if (category) formData.append("id", category.id);

        const action = category
            ? updateCategory(formData)
            : createCategory(formData);

        toast.promise(action, {
            loading: category ? "Updating category..." : "Creating category...",

            success: () => {
                setOpen(false);

                return `Category ${
                    category ? "updated" : "created"
                } successfully.`;
            },

            error: "An error occurred.",
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>

            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>
                        {category ? "Edit Category" : "Create Category"}
                    </DialogTitle>

                    <DialogDescription>
                        {category
                            ? "Update the details of your category."
                            : "Create a new category to organize your events."}
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-8"
                    >
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Name</FormLabel>

                                    <FormControl>
                                        <Input
                                            placeholder="e.g. Technology"
                                            {...field}
                                        />
                                    </FormControl>

                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>

                                    <FormControl>
                                        <Textarea
                                            placeholder="A short description of the category."
                                            {...field}
                                        />
                                    </FormControl>

                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <ImageUpload
                            control={form.control}
                            name="iconUrl"
                            initialImageUrl={category?.iconUrl || undefined}
                        />

                        <DialogFooter>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Saving..." : "Save"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
};
