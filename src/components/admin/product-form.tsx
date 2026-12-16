"use client";

import { ArrowLeftIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { saveProduct } from "@/actions/admin";
import { GlazeFields, type GlazeDraft } from "@/components/admin/glaze-fields";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { EditableProduct } from "@/data/admin-products";
import type { Tables } from "@/lib/database.types";
import { TILE_PATTERNS, renderTiles, type TilePattern } from "@/lib/tiles/render";
import { fieldErrors, productSchema } from "@/lib/validation";

type Props = { collections: Tables<"collections">[]; product: EditableProduct | null };

const PATTERN_LABEL: Record<TilePattern, string> = {
  square: "Square", checker: "Checker", bejmat: "Bejmat, half bond", herringbone: "Herringbone",
  triangles: "Half squares", hexagon: "Hexagon", scale: "Scale", "star-cross": "Star and cross", khatem: "Khatem",
};

const newGlaze = (): GlazeDraft => ({
  key: crypto.randomUUID(), id: null, sku: "", name: "", colorFamily: "white",
  palette: ["#e9e6dc"], price: "", stock: "0", stockSeen: 0, isActive: true,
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
    description: product?.description ?? "",
    collectionId: product?.collection_id ?? "",
    pattern: product?.pattern ?? ("square" as TilePattern),
    tileSize: product?.tile_size ?? "",
    thicknessMm: String(product?.thickness_mm ?? ""),
    piecesPerBox: String(product?.pieces_per_box ?? ""),
    boxM2: String(product?.box_m2 ?? ""),
    isActive: product?.is_active ?? true,
    isFeatured: product?.is_featured ?? false,
  });
  const [glazes, setGlazes] = useState<GlazeDraft[]>(() =>
    product?.variants.map((variant) => ({
      key: variant.id, id: variant.id, sku: variant.sku, name: variant.name,
      colorFamily: variant.color_family, palette: variant.palette,
      price: String(variant.price_cents / 100), stock: String(variant.stock),
      stockSeen: variant.stock, isActive: variant.is_active,
    })) ?? [],
  );
  const [selected, setSelected] = useState(0);
  const shown = glazes[Math.min(selected, glazes.length - 1)];

  /** An error disappears once its field is edited; saving checks everything again. */
  const clearErrors = (isStale: (path: string) => boolean) =>
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([path]) => !isStale(path))));

  const set = (change: Partial<typeof fields>) => {
    setFields((current) => ({ ...current, ...change }));
    clearErrors((path) => path in change);
  };
  const text = (name: "slug" | "description" | "tileSize" | "thicknessMm" | "piecesPerBox" | "boxM2") => ({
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
      thicknessMm: toNumber(fields.thicknessMm),
      piecesPerBox: toNumber(fields.piecesPerBox),
      boxM2: toNumber(fields.boxM2),
      variants: glazes.map((glaze) => ({
        id: glaze.id, sku: glaze.sku, name: glaze.name, colorFamily: glaze.colorFamily, palette: glaze.palette,
        price: toNumber(glaze.price), stock: toNumber(glaze.stock), stockSeen: glaze.stockSeen, isActive: glaze.isActive,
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
            <Field>
              <FieldLabel htmlFor="pattern">Pattern</FieldLabel>
              <Select value={fields.pattern} onValueChange={(pattern) => set({ pattern: pattern as TilePattern })}>
                <SelectTrigger id="pattern" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent position="popper">
                  {TILE_PATTERNS.map((pattern) => <SelectItem key={pattern} value={pattern}>{PATTERN_LABEL[pattern]}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>

            <TextField label="Piece size" placeholder="10 × 10 cm" {...text("tileSize")} />
            <TextField label="Thickness, mm" inputMode="numeric" {...text("thicknessMm")} />
            <TextField label="Pieces per box" inputMode="numeric" {...text("piecesPerBox")} />
            <TextField label="Box covers, m²" inputMode="decimal" {...text("boxM2")} />
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Glazes</h2>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setGlazes((current) => [...current, newGlaze()]);
                  setSelected(glazes.length);
                  clearErrors((path) => path === "variants");
                }}
              >
                <PlusIcon /> Add glaze
              </Button>
            </div>
            {errors.variants && <FieldError>{errors.variants}</FieldError>}
            <div className="space-y-4">
              {glazes.map((glaze, index) => (
                <GlazeFields
                  key={glaze.key}
                  glaze={glaze}
                  index={index}
                  errors={errors}
                  onFocus={() => setSelected(index)}
                  onChange={(change) => {
                    setGlazes((current) => current.map((item) => (item.key === glaze.key ? { ...item, ...change } : item)));
                    clearErrors((path) => Object.keys(change).some((name) => path === `variants.${index}.${name}`));
                  }}
                  onRemove={() => {
                    setGlazes((current) => current.filter((item) => item.key !== glaze.key));
                    // Paths are positional, so they no longer point at the right glaze.
                    clearErrors((path) => path.startsWith("variants"));
                  }}
                />
              ))}
              {glazes.length === 0 && (
                <p className="border-y py-8 text-muted-foreground">A product needs at least one glaze, with its own price and stock.</p>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <div className="aspect-4/5 bg-muted">
            {shown && (
              // Drawn in the browser, so dragging a colour updates the wall live.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`data:image/svg+xml,${encodeURIComponent(renderTiles(fields.pattern, shown.palette))}`}
                alt={`Preview of ${fields.name || "the product"}`}
                className="size-full object-cover"
              />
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
            <FieldDescription>Featured tiles can appear on the home page wall.</FieldDescription>
          </div>
        </aside>
      </div>
    </form>
  );
}
