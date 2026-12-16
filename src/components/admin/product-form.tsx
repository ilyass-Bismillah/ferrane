"use client";

import { ArrowLeftIcon, PlusIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { saveProduct } from "@/actions/admin";
import { FinishFields, type FinishDraft } from "@/components/admin/finish-fields";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { ProductImage } from "@/components/product-image";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { EditableProduct } from "@/data/admin-products";
import type { Tables } from "@/lib/database.types";
import { isPhotoUrl } from "@/lib/photos";
import { fieldErrors, productSchema } from "@/lib/validation";

type Props = { collections: Tables<"collections">[]; product: EditableProduct | null };

const photoList = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);

const newFinish = (): FinishDraft => ({
  key: crypto.randomUUID(), id: null, sku: "", name: "", colorFamily: "black",
  swatch: "#2a2c30", photos: "", prices: { USD: "", EUR: "", GBP: "" }, stock: "0", stockSeen: 0, isActive: true,
});

const slugify = (name: string) =>
  name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** An empty box should read as "missing", not as zero. */
const toNumber = (value: string) => (value.trim() === "" ? Number.NaN : Number(value.replace(",", ".")));

export function ProductForm({ collections, product }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [fields, setFields] = useState({
    name: product?.name ?? "",
    slug: product?.slug ?? "",
    summary: product?.summary ?? "",
    description: product?.description ?? "",
    collectionId: product?.collection_id ?? "",
    specs: (product?.specs ?? [{ label: "Warranty", value: "2 years" }]).map((spec) => ({ ...spec, key: crypto.randomUUID() as string })),
    hasPlug: product?.has_plug ?? false,
    isActive: product?.is_active ?? true,
    isFeatured: product?.is_featured ?? false,
  });
  const [finishes, setFinishes] = useState<FinishDraft[]>(() =>
    product?.variants.map((variant) => ({
      key: variant.id, id: variant.id, sku: variant.sku, name: variant.name,
      colorFamily: variant.color_family, swatch: variant.swatch, photos: variant.photos.join("\n"),
      prices: {
        USD: String(variant.prices.USD / 100), EUR: String(variant.prices.EUR / 100), GBP: String(variant.prices.GBP / 100),
      },
      stock: String(variant.stock),
      stockSeen: variant.stock, isActive: variant.is_active,
    })) ?? [],
  );
  const [selected, setSelected] = useState(0);
  const shown = photoList(finishes[Math.min(selected, finishes.length - 1)]?.photos ?? "").find(isPhotoUrl);

  /** An error disappears once its field is edited; saving checks everything again. */
  const clearErrors = (isStale: (path: string) => boolean) =>
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([path]) => !isStale(path))));

  const set = (change: Partial<typeof fields>) => {
    setFields((current) => ({ ...current, ...change }));
    clearErrors((path) => path.split(".")[0] in change);
  };
  const text = (name: "slug" | "summary" | "description") => ({
    name,
    value: fields[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => set({ [name]: event.target.value }),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const input = {
      ...fields,
      id: product?.id ?? null,
      specs: fields.specs.map(({ label, value }) => ({ label, value })),
      variants: finishes.map((finish) => ({
        id: finish.id, sku: finish.sku, name: finish.name, colorFamily: finish.colorFamily,
        swatch: finish.swatch, photos: photoList(finish.photos),
        prices: { USD: toNumber(finish.prices.USD), EUR: toNumber(finish.prices.EUR), GBP: toNumber(finish.prices.GBP) },
        stock: toNumber(finish.stock), stockSeen: finish.stockSeen, isActive: finish.isActive,
      })),
    };
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      toast.error("Check the highlighted fields.");
      return;
    }
    setErrors({});
    startTransition(async () => {
      const result = await saveProduct(input);
      if (!result.ok) {
        setErrors(result.errors ?? {});
        toast.error(result.message);
        return;
      }
      toast.success(`${fields.name} saved`);
      router.push("/admin/products");
    });
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/admin/products" className="mb-2 inline-flex items-center gap-1.5 py-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeftIcon className="size-4" /> Products
          </Link>
          <h1 className="display text-3xl">{product ? product.name : "New product"}</h1>
        </div>
        <Button type="submit" disabled={isPending}>{isPending ? "Saving…" : "Save product"}</Button>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-14">
        <div className="space-y-12">
          <section className="grid gap-5 sm:grid-cols-2">
            <TextField
              name="name"
              label="Name"
              value={fields.name}
              error={errors.name}
              onChange={(event: { target: { value: string } }) => {
                const name = event.target.value;
                // New products get an address from their name until it is edited by hand.
                const follow = !product && fields.slug === slugify(fields.name);
                set(follow ? { name, slug: slugify(name) } : { name });
              }}
            />
            <TextField label="Web address" {...text("slug")} />
            <div className="sm:col-span-2"><TextField label="Summary" placeholder="Wireless noise-cancelling headphones" {...text("summary")} /></div>
            <div className="sm:col-span-2"><TextField multiline label="Description" {...text("description")} /></div>

            <Field data-invalid={Boolean(errors.collectionId)}>
              <FieldLabel htmlFor="collection">Collection</FieldLabel>
              <Select value={fields.collectionId} onValueChange={(collectionId) => set({ collectionId })}>
                <SelectTrigger id="collection" className="w-full" aria-invalid={Boolean(errors.collectionId)}><SelectValue placeholder="Choose one" /></SelectTrigger>
                <SelectContent position="popper">
                  {collections.map((collection) => <SelectItem key={collection.id} value={collection.id}>{collection.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {errors.collectionId && <FieldError>{errors.collectionId}</FieldError>}
            </Field>
            <div className="space-y-1 sm:pt-8">
              <Field orientation="horizontal">
                <FieldLabel htmlFor="has-plug">Plugs into the wall</FieldLabel>
                <Switch id="has-plug" checked={fields.hasPlug} onCheckedChange={(hasPlug) => set({ hasPlug })} />
              </Field>
              <FieldDescription>It is then packed with the plug of the delivery country.</FieldDescription>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Specs</h2>
              <Button
                type="button"
                variant="outline"
                onClick={() => set({ specs: [...fields.specs, { label: "", value: "", key: crypto.randomUUID() }] })}
              >
                <PlusIcon /> Add spec
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">Use the same labels across products, so they line up on the compare page.</p>
            {errors.specs && <FieldError>{errors.specs}</FieldError>}
            <ul className="space-y-3">
              {fields.specs.map((spec, index) => {
                const edit = (change: Partial<typeof spec>) =>
                  set({ specs: fields.specs.map((item) => (item.key === spec.key ? { ...item, ...change } : item)) });
                const labelError = errors[`specs.${index}.label`];
                const valueError = errors[`specs.${index}.value`];
                return (
                  <li key={spec.key}>
                    <div className="grid grid-cols-[1fr_1.6fr_auto] gap-2">
                      <Input aria-label={`Spec ${index + 1}, label`} placeholder="Battery" value={spec.label} aria-invalid={Boolean(labelError)} onChange={(event) => edit({ label: event.target.value })} />
                      <Input aria-label={`Spec ${index + 1}, value`} placeholder="38 hours" value={spec.value} aria-invalid={Boolean(valueError)} onChange={(event) => edit({ value: event.target.value })} />
                      <Button type="button" variant="ghost" size="icon-lg" aria-label={`Remove ${spec.label || "spec"}`} onClick={() => set({ specs: fields.specs.filter((item) => item.key !== spec.key) })}>
                        <XIcon />
                      </Button>
                    </div>
                    {(labelError || valueError) && <FieldError className="mt-1">{labelError ?? valueError}</FieldError>}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Finishes</h2>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFinishes((current) => [...current, newFinish()]);
                  setSelected(finishes.length);
                  clearErrors((path) => path === "variants");
                }}
              >
                <PlusIcon /> Add finish
              </Button>
            </div>
            {errors.variants && <FieldError>{errors.variants}</FieldError>}
            <div className="space-y-4">
              {finishes.map((finish, index) => (
                <FinishFields
                  key={finish.key}
                  finish={finish}
                  index={index}
                  errors={errors}
                  onFocus={() => setSelected(index)}
                  onChange={(change) => {
                    setFinishes((current) => current.map((item) => (item.key === finish.key ? { ...item, ...change } : item)));
                    clearErrors((path) => Object.keys(change).some((name) => path.startsWith(`variants.${index}.${name}`)));
                  }}
                  onRemove={() => {
                    setFinishes((current) => current.filter((item) => item.key !== finish.key));
                    // Paths are positional, so they no longer point at the right finish.
                    clearErrors((path) => path.startsWith("variants"));
                  }}
                />
              ))}
              {finishes.length === 0 && (
                <p className="border-y py-8 text-muted-foreground">A product needs at least one finish, with its own price and stock.</p>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <div className="relative grid aspect-4/3 place-items-center overflow-hidden rounded-2xl bg-muted">
            {shown ? (
              <ProductImage photo={shown} alt={`Preview of ${fields.name || "the product"}`} sizes="360px" />
            ) : (
              <p className="p-6 text-center text-sm text-muted-foreground">The first photo of the finish you are editing shows here.</p>
            )}
          </div>
          <Field orientation="horizontal">
            <FieldLabel htmlFor="is-active">Visible in the shop</FieldLabel>
            <Switch id="is-active" checked={fields.isActive} onCheckedChange={(isActive) => set({ isActive })} />
          </Field>
          <div className="space-y-1">
            <Field orientation="horizontal">
              <FieldLabel htmlFor="is-featured">Featured</FieldLabel>
              <Switch id="is-featured" checked={fields.isFeatured} onCheckedChange={(isFeatured) => set({ isFeatured })} />
            </Field>
            <FieldDescription>The first six featured products open the home page.</FieldDescription>
          </div>
        </aside>
      </div>
    </form>
  );
}
