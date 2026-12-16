"use client";

import { StarIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Stars } from "@/components/stars";
import { TextField } from "@/components/text-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/dates";
import { count } from "@/lib/format";
import { cn } from "@/lib/utils";
import { fieldErrors, reviewSchema } from "@/lib/validation";
import { addReview, removeReview, useReviews } from "@/stores/lists";
import { ordersOf, useOrders } from "@/stores/orders";
import { useProfile } from "@/stores/profile";

export function Reviews({ slug, name }: { slug: string; name: string }) {
  const { reviews, average } = useReviews(slug);
  const profile = useProfile();
  const orders = useOrders();
  const hasBought = profile && ordersOf(orders, profile).some((order) => order.items.some((item) => item.slug === slug));

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[18rem_1fr] lg:gap-16">
      <div className="space-y-5">
        {reviews.length > 0 && (
          <>
            <div className="flex items-end gap-3">
              <p className="display text-6xl">{average.toFixed(1)}</p>
              <div className="pb-1 text-sm text-muted-foreground"><Stars rating={average} /><br />{count(reviews.length, "review")}</div>
            </div>
            <ul className="space-y-1.5 text-sm" aria-label="Reviews by rating">
              {[5, 4, 3, 2, 1].map((rating) => {
                const total = reviews.filter((review) => review.rating === rating).length;
                return (
                  <li key={rating} className="flex items-center gap-3">
                    <span className="w-12">{count(rating, "star")}</span>
                    <span aria-hidden className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                      <span className="block h-full rounded-full bg-primary" style={{ width: `${(total / reviews.length) * 100}%` }} />
                    </span>
                    <span className="w-4 text-right text-muted-foreground tabular-nums">{total}</span>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        {hasBought && <p className="text-sm">You have ordered {name}. How is it?</p>}
        <ReviewDialog slug={slug} name={name} author={profile?.full_name ?? ""} />
      </div>

      {reviews.length === 0 ? (
        <p className="text-base text-muted-foreground">Nobody has reviewed {name} yet.</p>
      ) : (
        <ul className="divide-y">
          {reviews.map((review) => (
            <li key={review.id} className="space-y-2 py-6 first:pt-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <Stars rating={review.rating} />
                <h3 className="text-base font-semibold">{review.title}</h3>
              </div>
              <p className="max-w-prose text-base leading-relaxed whitespace-pre-line">{review.body}</p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted-foreground">
                {review.author}, {formatDate(review.created_at)}
                {review.is_sample
                  ? <Badge variant="outline">Sample review</Badge>
                  : <button type="button" onClick={() => removeReview(review.id)} className="py-1 underline underline-offset-4 hover:text-foreground">Delete</button>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ReviewDialog({ slug, name, author }: { slug: string; name: string; author: string }) {
  const [isOpen, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = reviewSchema.safeParse({ ...Object.fromEntries(new FormData(event.currentTarget)), rating });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    addReview({ product: slug, ...parsed.data });
    setOpen(false);
    toast.success("Thank you. Your review is on the page.");
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setOpen(open);
        setRating(0);
        setErrors({});
      }}
    >
      <DialogTrigger asChild><Button variant="outline">Write a review</Button></DialogTrigger>
      <DialogContent className="p-6 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="display text-2xl">Review {name}</DialogTitle>
          <DialogDescription>It is saved in this browser and only you will see it.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-5">
          <fieldset>
            <legend className="mb-1 text-sm font-medium">Rating</legend>
            <div className="-ml-1 flex">
              {[1, 2, 3, 4, 5].map((value) => (
                <label key={value} className="cursor-pointer rounded-md p-1 has-focus-visible:ring-3 has-focus-visible:ring-ring">
                  <input type="radio" name="stars" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" />
                  <StarIcon aria-hidden className={cn("size-8", value <= rating ? "fill-signal text-signal" : "text-input")} />
                  <span className="sr-only">{count(value, "star")}</span>
                </label>
              ))}
            </div>
            {errors.rating && <p role="alert" className="text-sm text-destructive">{errors.rating}</p>}
          </fieldset>
          <TextField name="author" label="Your name" defaultValue={author} error={errors.author} autoComplete="name" />
          <TextField name="title" label="Title" error={errors.title} placeholder="In a few words" />
          <TextField name="body" label="Review" multiline rows={4} error={errors.body} placeholder="What do you use it for?" />
          <Button type="submit" size="lg" className="w-full">Post review</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
