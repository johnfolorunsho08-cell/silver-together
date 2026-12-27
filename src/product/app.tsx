import type { Address } from "viem";
import { ShoppingBasket } from "lucide-react";
import { SilverTogether0c60Abi, SilverTogether0c60Address } from "../contracts";
import { chain, publicClient } from "../lib/chain";
import { DAY, G, P, T, day, gd, left, many, who, type Act, type Ctx, type Product, type View } from "../studio/kit";

const address = SilverTogether0c60Address[chain.id];
const load = (user: Address, at: bigint) => publicClient.readContract({ address: address!, abi: SilverTogether0c60Abi, functionName: "look", args: [user, at], authorizationList: undefined });
type Data = Awaited<ReturnType<typeof load>>;
const sample: Data = { time: T, pages: 1n, orders: 2n, waiting: G(18200), delivered: 41n, list: [
  { id: 2n, organiser: P(1), title: "Bag of rice, shared by paint bucket", price: G(2600), need: 10n, count: 7n, end: T + 170000n, filledAt: 0n, delivered: 0n, mine: 1 },
  { id: 1n, organiser: P(2), title: "Department hoodies, black", price: G(5200), need: 20n, count: 20n, end: T - 90000n, filledAt: T - 200000n, delivered: 13n, mine: 0 }] };

function view({ d, me, now }: Ctx<Data>): View {
  const open = (o: Data["list"][number]) => !o.filledAt && now < Number(o.end);
  const top = d.list.find(open) ?? d.list[0];
  const acts = (o: Data["list"][number]): (Act | false)[] => [
    open(o) && o.mine !== 1 && { label: "Join for " + gd(o.price), done: "You’re in the order", method: "join", args: () => [o.id, o.price], spend: o.price, say: "If it doesn’t fill in time, you take this back." },
    o.filledAt > 0n && o.mine === 1 && { label: "Got it", done: "Organiser paid", method: "gotIt", args: () => [o.id], say: "Only tap this when the item is in your hand. It pays the organiser." },
    o.mine === 1 && (o.filledAt ? now >= Number(o.filledAt) + 14 * DAY : now >= Number(o.end)) && { label: "Take my G$ back", done: "Money returned", method: "takeBack", args: () => [o.id] }];
  return {
    scene: <div className="crate"><strong>{top?.title ?? "Your first bulk order"}</strong><div>{Array.from({ length: Number(top?.need ?? 10) }, (_, i) => <i key={i} className={i < Number(top?.count ?? 0) ? "in" : ""} style={{ animationDelay: i * 40 + "ms" }} />)}</div>
      <span>{!top ? "Every square is a person" : top.filledAt ? "Full. " + top.delivered + " handed over" : open(top) ? many(Number(top.need - top.count), "more person", "more people") + " in " + left(top.end, now) : "Didn’t fill. Take your G$ back"}</span></div>,
    stats: [["Held for buyers", gd(d.waiting)], ["Handed over", String(d.delivered)], ["Orders", String(d.orders)]],
    title: d.list.some((o) => o.mine === 1) ? "You’re in" : "Buy it together",
    text: d.list.some((o) => o.mine === 1) ? "Send the link to friends so the order fills faster." : "Start an order and share the link, or join one below.",
    acts: [{ label: "Start an order", done: "Order started", method: "startOrder", fields: [{ key: "title", label: "What are we buying?", kind: "text", hint: "Bag of rice" }, { key: "price", label: "Price each (G$)", kind: "gd", hint: "2600" }, { key: "need", label: "People needed", kind: "number", hint: "10" },
      { key: "days", label: "Open for", kind: "pick", start: "3", options: [["1", "1 day"], ["3", "3 days"], ["7", "7 days"], ["14", "14 days"]] }], args: (f) => [f.text("title"), f.gd("price"), f.int("need"), f.int("days")] }],
    list: { title: "Orders", empty: "No orders yet. Start the first one.", cards: d.list.map((o) => ({ id: String(o.id), title: o.title, value: gd(o.price), bar: Number(o.count) / Number(o.need), tag: o.filledAt ? "Full" : open(o) ? "Open" : "Didn’t fill", tone: o.filledAt ? "good" : open(o) ? undefined : "warn",
      note: o.count + " of " + o.need + " · by " + who(o.organiser, me), acts: acts(o) })) },
  };
}

export const product: Product<Data> = { address, abi: SilverTogether0c60Abi, icon: ShoppingBasket, load, sample, view,
  layout: [["front",["words","picture"]],["rail",["list"]],["stack",["scene","stats"]],["join",["next","extra","how"]]],
  how: [
  "Anyone can start an order: what it is, the price each, how many people it needs, and how long.",
  "You pay when you join. The G$ is held here.",
  "If it fills, the organiser buys in bulk and hands items over.",
  "Tap “Got it” when the item is in your hand. That pays the organiser for yours.",
  "If the order doesn’t fill, or 14 days pass after it fills and you haven’t tapped “Got it”, you can take your G$ back."
] };
