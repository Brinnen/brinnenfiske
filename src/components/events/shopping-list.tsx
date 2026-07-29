"use client";

import { useEffect, useOptimistic, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  addShoppingItem,
  deleteShoppingItem,
  toggleShoppingItem,
  uploadReceipt,
} from "@/app/actions";
import type { Receipt, ShoppingItem } from "@/types/database";
import { CameraUpload } from "@/components/events/camera-upload";

type ItemWithNames = ShoppingItem & {
  checked_by_name?: string | null;
};

export function ShoppingList({
  eventId,
  initialItems,
  initialReceipts,
  initialReceiptUrls = {},
  profiles,
  currentUserId,
}: {
  eventId: string;
  initialItems: ShoppingItem[];
  initialReceipts: Receipt[];
  initialReceiptUrls?: Record<string, string>;
  profiles: Record<string, string>;
  currentUserId: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [receipts, setReceipts] = useState(initialReceipts);
  const [receiptUrls, setReceiptUrls] = useState(initialReceiptUrls);
  const [optimisticItems, setOptimisticItems] = useOptimistic(items);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setItems(initialItems);
    setReceipts(initialReceipts);
    setReceiptUrls(initialReceiptUrls);
  }, [initialItems, initialReceipts, initialReceiptUrls]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`shopping:${eventId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "shopping_items",
          filter: `event_id=eq.${eventId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setItems((prev) => {
              if (prev.some((i) => i.id === (payload.new as ShoppingItem).id)) return prev;
              return [...prev, payload.new as ShoppingItem];
            });
          } else if (payload.eventType === "UPDATE") {
            setItems((prev) =>
              prev.map((i) =>
                i.id === (payload.new as ShoppingItem).id ? (payload.new as ShoppingItem) : i,
              ),
            );
          } else if (payload.eventType === "DELETE") {
            setItems((prev) => prev.filter((i) => i.id !== (payload.old as ShoppingItem).id));
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [eventId]);

  useEffect(() => {
    const missing = receipts.filter((receipt) => !receiptUrls[receipt.id]);
    if (missing.length === 0) return;

    const supabase = createClient();
    let cancelled = false;

    async function loadUrls() {
      const { data } = await supabase.storage
        .from("receipts")
        .createSignedUrls(
          missing.map((receipt) => receipt.file_path),
          3600,
        );
      if (cancelled || !data) return;

      const byPath = new Map(
        missing.map((receipt) => [receipt.file_path, receipt.id] as const),
      );
      const next: Record<string, string> = {};
      for (const entry of data) {
        if (!entry.path || !entry.signedUrl) continue;
        const id = byPath.get(entry.path);
        if (id) next[id] = entry.signedUrl;
      }
      if (Object.keys(next).length) {
        setReceiptUrls((prev) => ({ ...prev, ...next }));
      }
    }

    loadUrls();
    return () => {
      cancelled = true;
    };
  }, [receipts, receiptUrls]);

  const displayItems = optimisticItems.map((item) => ({
    ...item,
    category: item.category || "buy",
    checked_by_name: item.checked_by ? profiles[item.checked_by] : null,
  })) as ItemWithNames[];

  const packItems = displayItems.filter((i) => i.category === "pack");
  const buyItems = displayItems.filter((i) => i.category !== "pack");

  function renderList(list: ItemWithNames[], emptyText: string) {
    const unchecked = list.filter((i) => !i.checked);
    const checked = list.filter((i) => i.checked);
    if (list.length === 0) {
      return <p className="mt-4 text-sm text-muted">{emptyText}</p>;
    }
    return (
      <>
        <ul className="mt-4 space-y-2">
          {unchecked.map((item) => (
            <ShoppingRow
              key={item.id}
              item={item}
              onToggle={(checked) => {
                startTransition(async () => {
                  setOptimisticItems(
                    items.map((i) =>
                      i.id === item.id
                        ? {
                            ...i,
                            checked,
                            checked_by: checked ? currentUserId : null,
                          }
                        : i,
                    ),
                  );
                  await toggleShoppingItem(item.id, checked, eventId);
                });
              }}
              onDelete={() => {
                startTransition(async () => {
                  setOptimisticItems(items.filter((i) => i.id !== item.id));
                  await deleteShoppingItem(item.id, eventId);
                });
              }}
            />
          ))}
        </ul>
        {checked.length > 0 && (
          <>
            <h4 className="mt-6 text-xs font-semibold uppercase tracking-wide text-muted">
              Klart
            </h4>
            <ul className="mt-2 space-y-2">
              {checked.map((item) => (
                <ShoppingRow
                  key={item.id}
                  item={item}
                  onToggle={(checkedVal) => {
                    startTransition(async () => {
                      setOptimisticItems(
                        items.map((i) =>
                          i.id === item.id
                            ? {
                                ...i,
                                checked: checkedVal,
                                checked_by: checkedVal ? currentUserId : null,
                              }
                            : i,
                        ),
                      );
                      await toggleShoppingItem(item.id, checkedVal, eventId);
                    });
                  }}
                  onDelete={() => {
                    startTransition(async () => {
                      setOptimisticItems(items.filter((i) => i.id !== item.id));
                      await deleteShoppingItem(item.id, eventId);
                    });
                  }}
                />
              ))}
            </ul>
          </>
        )}
      </>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <section className="surface rounded-3xl p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-brand-deep">Listor</h2>
          <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">
            Live
          </span>
        </div>
        <p className="mt-2 text-sm text-muted">
          Att ta med + handla — bocka av live i stugan eller butiken.
        </p>

        <form
          className="mt-5 grid gap-3 md:grid-cols-[1fr_auto_auto_auto]"
          action={(formData) => {
            setError(null);
            startTransition(async () => {
              const result = await addShoppingItem(eventId, formData);
              if (result?.error) setError(result.error);
              else (document.getElementById("add-item-form") as HTMLFormElement | null)?.reset();
            });
          }}
          id="add-item-form"
        >
          <input className="input" name="name" placeholder="T.ex. kaffe" required />
          <input className="input md:max-w-28" name="quantity" placeholder="Antal" />
          <select className="input md:max-w-36" name="category" defaultValue="buy">
            <option value="buy">Handla</option>
            <option value="pack">Ta med</option>
          </select>
          <button className="btn btn-primary w-full shrink-0 md:w-auto" type="submit" disabled={pending}>
            Lägg till
          </button>
        </form>
        {error && <p className="mt-2 text-sm text-danger">{error}</p>}

        <div className="mt-8">
          <h3 className="font-display text-xl text-brand-deep">Att ta med</h3>
          {renderList(packItems, "Inget i packlistan ännu.")}
        </div>

        <div className="mt-10 border-t border-border pt-8">
          <h3 className="font-display text-xl text-brand-deep">Handla</h3>
          {renderList(buyItems, "Inköpslistan är tom.")}
        </div>
      </section>

      <section className="surface rounded-3xl p-4 sm:p-6">
        <h2 className="font-display text-2xl text-brand-deep">Kvitton</h2>
        <p className="mt-2 text-sm text-muted">Fota kvittot med mobilen eller välj från biblioteket.</p>
        <div className="mt-5">
          <CameraUpload
            eventId={eventId}
            captionName="note"
            submitLabel="Ladda upp kvitto"
            onUpload={async (formData) => {
              const result = await uploadReceipt(eventId, formData);
              if (!result?.error) router.refresh();
              return result;
            }}
          />
        </div>

        <ul className="mt-6 space-y-3">
          {receipts.map((r) => (
            <li key={r.id} className="rounded-2xl bg-background px-4 py-3 text-sm">
              <p className="font-medium">{r.note || "Kvitto"}</p>
              <p className="text-muted">
                {new Date(r.created_at).toLocaleString("sv-SE")} ·{" "}
                {profiles[r.uploaded_by] || "Okänd"}
              </p>
              {receiptUrls[r.id] && (
                <a
                  href={receiptUrls[r.id]}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block text-brand underline"
                >
                  Visa kvitto
                </a>
              )}
            </li>
          ))}
          {receipts.length === 0 && <p className="text-sm text-muted">Inga kvitton ännu.</p>}
        </ul>
      </section>
    </div>
  );
}

function ShoppingRow({
  item,
  onToggle,
  onDelete,
}: {
  item: ItemWithNames;
  onToggle: (checked: boolean) => void;
  onDelete: () => void;
}) {
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-background px-3 py-3">
      <input
        type="checkbox"
        className="h-5 w-5 accent-[var(--brand)]"
        checked={item.checked}
        onChange={(e) => onToggle(e.target.checked)}
      />
      <div className="min-w-0 flex-1">
        <p className={`font-medium ${item.checked ? "text-muted line-through" : ""}`}>
          {item.name}
          {item.quantity ? ` · ${item.quantity}` : ""}
        </p>
        {item.checked && item.checked_by_name && (
          <p className="text-xs text-muted">Plockad av {item.checked_by_name}</p>
        )}
      </div>
      <button type="button" className="btn btn-ghost px-2 py-1 text-xs" onClick={onDelete}>
        Ta bort
      </button>
    </li>
  );
}
