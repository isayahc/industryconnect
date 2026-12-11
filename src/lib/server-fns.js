import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { sceneDigest, sceneStats, validateSceneShape } from "@/lib/scene-package.server";
import { reconcilePurchase } from "@/lib/payments.server";

const CATEGORIES = ["manufacturing", "game-worlds", "sci-fi", "asset-packs"];

const SORTS = {
  new: "-created_date",
  "price-asc": "price",
  "price-desc": "-price",
  popular: "-downloads",
};

function handleFrom(user) {
  const source = user?.full_name || user?.email || "creator";
  return String(source)
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, ".")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 32) || "creator";
}

export const listSpaces = createServerFn({ method: "GET" })
  .validator(
    z.object({
      category: z.string().max(40).optional(),
      q: z.string().max(80).optional(),
      sort: z.enum(["new", "price-asc", "price-desc", "popular"]).optional(),
    })
  )
  .handler(async ({ data, context }) => {
    const query = { status: "published" };
    if (data.category && CATEGORIES.includes(data.category)) query.category = data.category;
    const term = (data.q || "").trim();
    if (term) {
      const rx = { $regex: term, $options: "i" };
      query.$or = [{ title: rx }, { tagline: rx }, { creator_handle: rx }, { creator_name: rx }];
    }
    const page = await context.getBase44().entities.Space.filter(query, {
      sort: SORTS[data.sort] || SORTS.new,
      limit: 60,
    });
    return page.items ?? [];
  });

export const getSpace = createServerFn({ method: "GET" })
  .validator(z.object({ spaceId: z.string() }))
  .handler(async ({ data, context }) => {
    try {
      return await context.getBase44().entities.Space.get(data.spaceId);
    } catch (error) {
      if (error?.status === 404) return null;
      throw error;
    }
  });

export const getSpaceAccess = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ spaceId: z.string() }))
  .handler(async ({ data, context }) => {
    const { user } = context;
    const base44 = context.getBase44();
    const owned = await base44.entities.Purchase.filter(
      {
        space_id: data.spaceId,
        status: "paid",
        $or: [{ buyer_user_id: user.id }, { buyer_email: user.email }],
      },
      { limit: 1 }
    );
    const space = await base44.entities.Space.get(data.spaceId).catch(() => null);
    return {
      owned: (owned.items ?? []).length > 0,
      isOwner: space?.created_by_id === user.id,
      isAdmin: user.role === "admin",
    };
  });

export const saveSpace = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      spaceId: z.string().optional(),
      title: z.string().min(2).max(80),
      tagline: z.string().max(200).optional(),
      description: z.string().max(4000).optional(),
      category: z.enum(CATEGORIES),
      price: z.number().min(0).max(100000),
      licence: z.string().max(160).optional(),
      scene: z.any(),
      publish: z.boolean().optional(),
    })
  )
  .handler(async ({ data, context }) => {
    const { user } = context;
    const base44 = context.getBase44();

    const problems = validateSceneShape(data.scene);
    if (problems.length) return { ok: false, errors: problems };

    const digest = sceneDigest(data.scene);
    const stats = sceneStats(data.scene);
    const payload = {
      title: data.title.trim(),
      tagline: (data.tagline || "").trim(),
      description: (data.description || "").trim(),
      category: data.category,
      price: Math.round(data.price * 100) / 100,
      licence: (data.licence || "Studio licence").trim(),
      scene: data.scene,
      asset_count: stats.assets,
      creator_name: user.full_name || user.email,
      creator_handle: handleFrom(user),
    };

    if (data.spaceId) {
      const existing = await base44.entities.Space.get(data.spaceId);
      if (existing.created_by_id !== user.id && user.role !== "admin") {
        return { ok: false, errors: ["You can only edit your own listings."] };
      }
      const revision = (existing.revision || 1) + 1;
      const revisions = [
        ...(existing.revisions || []),
        { revision, digest, at: new Date().toISOString(), rooms: stats.rooms, placements: stats.placements },
      ].slice(-25);
      const space = await base44.entities.Space.update(data.spaceId, {
        ...payload,
        revision,
        revisions,
        ...(data.publish ? { status: "published" } : {}),
      });
      return { ok: true, space, digest };
    }

    const space = await base44.entities.Space.create({
      ...payload,
      status: data.publish ? "published" : "draft",
      revision: 1,
      revisions: [{ revision: 1, digest, at: new Date().toISOString(), rooms: stats.rooms, placements: stats.placements }],
      downloads: 0,
      sales_count: 0,
      report_count: 0,
    });
    return { ok: true, space, digest };
  });

export const checkScene = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ scene: z.any() }))
  .handler(async ({ data }) => {
    const errors = validateSceneShape(data.scene);
    return {
      ok: errors.length === 0,
      errors,
      digest: errors.length ? null : sceneDigest(data.scene),
      stats: sceneStats(data.scene),
    };
  });

export const setSpaceStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ spaceId: z.string(), status: z.enum(["draft", "published", "unlisted"]) }))
  .handler(async ({ data, context }) => {
    const space = await context.getBase44().entities.Space.update(data.spaceId, { status: data.status });
    return { ok: true, space };
  });

export const deleteSpace = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ spaceId: z.string() }))
  .handler(async ({ data, context }) => {
    await context.getBase44().entities.Space.delete(data.spaceId);
    return { ok: true };
  });

export const myStudio = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const { user } = context;
    const base44 = context.getBase44();
    const [spaces, sales] = await Promise.all([
      base44.entities.Space.filter({ created_by_id: user.id }, { sort: "-created_date", limit: 60 }),
      base44.entities.Purchase.filter({ seller_id: user.id, status: "paid" }, { sort: "-created_date", limit: 60 }),
    ]);
    const items = spaces.items ?? [];
    const sold = sales.items ?? [];
    return {
      spaces: items,
      sales: sold,
      revenue: sold.reduce((sum, p) => sum + (Number(p.amount) || 0), 0) / 100,
      published: items.filter((s) => s.status === "published").length,
      downloads: items.reduce((sum, s) => sum + (s.downloads || 0), 0),
    };
  });

export const myLibrary = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const { user } = context;
    const admin = context.getBase44().asServiceRole;
    const purchases = await admin.entities.Purchase.filter(
      {
        status: "paid",
        $or: [{ buyer_user_id: user.id }, { buyer_email: user.email }],
      },
      { sort: "-created_date", limit: 80 }
    );
    const list = purchases.items ?? [];
    const ids = [...new Set(list.map((p) => p.space_id).filter(Boolean))];
    const spaces = ids.length
      ? (await admin.entities.Space.filter({ id: { $in: ids } }, { limit: 80 })).items ?? []
      : [];
    const byId = Object.fromEntries(spaces.map((s) => [s.id, s]));
    return {
      items: list
        .map((purchase) => ({ purchase, space: byId[purchase.space_id] }))
        .filter((entry) => entry.space),
    };
  });

// Public by design: storefront buyers often have no account, so checkout never requires one.
export const startCheckout = createServerFn({ method: "POST" })
  .validator(z.object({ spaceId: z.string() }))
  .handler(async ({ data, context }) => {
    const visitor = context.getBase44();
    const admin = visitor.asServiceRole;

    const space = await admin.entities.Space.get(data.spaceId).catch(() => null);
    if (!space || space.status !== "published") {
      return { ok: false, error: "This space is not for sale right now." };
    }
    const amount = Math.round(Number(space.price) * 100);
    if (!Number.isFinite(amount) || amount < 50) {
      return { ok: false, error: "This listing's price is below the minimum the payment provider accepts." };
    }

    const me = await visitor.auth.me().catch(() => null);

    try {
      const checkout = await admin.payments.createCheckout({
        items: [{ name: space.title, amount, quantity: 1 }],
        success_path: "/thank-you",
      });
      await admin.entities.Purchase.create({
        checkout_id: checkout.checkout_id,
        space_id: space.id,
        space_title: space.title,
        seller_id: space.created_by_id,
        buyer_email: me?.email || "",
        buyer_user_id: me?.id || "",
        amount,
        status: "pending",
        granted: false,
      });
      return { ok: true, redirectUrl: checkout.redirect_url, checkoutId: checkout.checkout_id };
    } catch (error) {
      return { ok: false, error: error?.message || "Could not start checkout." };
    }
  });

export const confirmCheckout = createServerFn({ method: "POST" })
  .validator(z.object({ checkoutId: z.string() }))
  .handler(async ({ data, context }) => {
    const admin = context.getBase44().asServiceRole;
    const page = await admin.entities.Purchase.filter({ checkout_id: data.checkoutId }, { limit: 1 });
    const purchase = (page.items ?? [])[0];
    if (!purchase) return { status: "unknown" };
    if (purchase.status === "paid") return { status: "paid", spaceId: purchase.space_id };
    try {
      const result = await reconcilePurchase(admin, purchase);
      return { status: result, spaceId: purchase.space_id };
    } catch (error) {
      return { status: "pending", spaceId: purchase.space_id, error: String(error?.message || error) };
    }
  });

export const reportSpace = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      spaceId: z.string(),
      spaceTitle: z.string().max(120).optional(),
      reason: z.enum(["stolen-assets", "broken-scene", "misleading", "other"]),
      details: z.string().max(1000).optional(),
    })
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    await base44.entities.Report.create({
      space_id: data.spaceId,
      space_title: data.spaceTitle || "",
      reason: data.reason,
      details: data.details || "",
      reporter_email: context.user.email,
      status: "open",
    });
    const space = await base44.entities.Space.get(data.spaceId).catch(() => null);
    if (space) {
      await base44.entities.Space.update(data.spaceId, { report_count: (space.report_count || 0) + 1 });
    }
    return { ok: true };
  });

export const adminReports = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
    const page = await context.getBase44().entities.Report.filter({ status: "open" }, { sort: "-created_date", limit: 60 });
    return page.items ?? [];
  });

export const resolveReport = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ reportId: z.string(), status: z.enum(["resolved", "dismissed"]) }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") throw Object.assign(new Error("Forbidden"), { status: 403 });
    await context.getBase44().entities.Report.update(data.reportId, { status: data.status });
    return { ok: true };
  });