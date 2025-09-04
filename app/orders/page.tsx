// "use client";

// import React, { useEffect, useMemo, useRef, useState } from "react";

// type Order = {
//   _id: string;
//   productName: string;
//   quantity: number;
//   status?: "placed" | "cancelled" | "fulfilled" | string;
//   createdAt?: string; // ISO date
// };

// type CreateOrderInput = {
//   productName: string;
//   quantity: number;
// };

// const API_BASE = process.env.NEXT_PUBLIC_ORDER_API_URL || "http://localhost:4001";
// const API_ROUTES = {
//   list: () => `${API_BASE}/orders`,
//   create: () => `${API_BASE}/orders`,
//   delete: (id: string) => `${API_BASE}/orders/${id}`,
// };

// async function fetchJSON<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
//   const res = await fetch(input, {
//     ...init,
//     headers: {
//       "Content-Type": "application/json",
//       ...(init?.headers || {}),
//     },
//     cache: "no-store",
//   });
//   if (!res.ok) {
//     const text = await res.text().catch(() => "");
//     throw new Error(text || `Request failed: ${res.status}`);
//   }
//   return res.json() as Promise<T>;
// }

// function formatDate(iso?: string) {
//   if (!iso) return "—";
//   try {
//     const d = new Date(iso);
//     return d.toLocaleString();
//   } catch {
//     return iso;
//   }
// }

// export default function OrdersPage() {
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   // Create form state
//   const [form, setForm] = useState<CreateOrderInput>({ productName: "", quantity: 1 });
//   const [submitting, setSubmitting] = useState(false);
//   const productInputRef = useRef<HTMLInputElement | null>(null);

//   // Toast/Notice
//   const [notice, setNotice] = useState<{ type: "success" | "error"; msg: string } | null>(null);
//   const showNotice = (type: "success" | "error", msg: string) => {
//     setNotice({ type, msg });
//     setTimeout(() => setNotice(null), 3000);
//   };

//   // Fetch orders
//   const loadOrders = async () => {
//     try {
//       setLoading(true);
//       setError(null);
//       const data = await fetchJSON<Order[]>(API_ROUTES.list());
//       // Sort: newest first (by createdAt if present)
//       data.sort((a, b) => {
//         const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
//         const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
//         return db - da;
//       });
//       setOrders(data);
//     } catch (e: unknown) {
//       const msg = e instanceof Error ? e.message : "Failed to load orders";
//       setError(msg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadOrders();
//   }, []);

//   // Create order
//   const handleCreate = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!form.productName.trim()) {
//       showNotice("error", "Product name required");
//       productInputRef.current?.focus();
//       return;
//     }
//     if (form.quantity <= 0) {
//       showNotice("error", "Quantity must be >= 1");
//       return;
//     }

//     try {
//       setSubmitting(true);
//       const created = await fetchJSON<Order>(API_ROUTES.create(), {
//         method: "POST",
//         body: JSON.stringify({
//           productName: form.productName.trim(),
//           quantity: Number(form.quantity),
//         }),
//       });
//       // Optimistic insert (top)
//       setOrders((prev) => [created, ...prev]);
//       setForm({ productName: "", quantity: 1 });
//       showNotice("success", "Order created");
//       // Optional: revalidate from server
//       loadOrders();
//     } catch (e: unknown) {
//       const msg = e instanceof Error ? e.message : "Failed to create order";
//       showNotice("error", msg);
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   // Delete order
//   const handleDelete = async (id: string) => {
//     const toDelete = orders.find((o) => o._id === id);
//     const confirmText = `Delete order${toDelete?.productName ? `: ${toDelete.productName}` : ""}?`;
//     if (!window.confirm(confirmText)) return;

//     // optimistic UI
//     const prev = orders;
//     setOrders((list) => list.filter((o) => o._id !== id));

//     try {
//       await fetchJSON<{ success: boolean }>(API_ROUTES.delete(id), { method: "DELETE" });
//       showNotice("success", "Order deleted");
//     } catch (e: unknown) {
//       // rollback
//       setOrders(prev);
//       const msg = e instanceof Error ? e.message : "Failed to delete order";
//       showNotice("error", msg);
//     }
//   };

//   const totalCount = orders.length;
//   const placedCount = useMemo(() => orders.filter((o) => (o.status || "placed") === "placed").length, [orders]);

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="mx-auto max-w-6xl px-4 py-8">
//         {/* Header */}
//         <div className="mb-6 flex items-center justify-between">
//           <div>
//             <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
//             <p className="text-sm text-gray-600">List • Create • Delete</p>
//           </div>
//           <div className="flex items-center gap-3 text-sm">
//             <span className="rounded-xl bg-white px-3 py-1 shadow-sm">Total: <b>{totalCount}</b></span>
//             <span className="rounded-xl bg-white px-3 py-1 shadow-sm">Placed: <b>{placedCount}</b></span>
//             <button
//               onClick={loadOrders}
//               className="rounded-2xl bg-black px-4 py-2 text-white hover:opacity-90 active:opacity-80"
//             >
//               Refresh
//             </button>
//           </div>
//         </div>

//         {/* Notice */}
//         {notice && (
//           <div
//             className={`mb-4 rounded-xl border p-3 text-sm ${
//               notice.type === "success" ? "border-green-200 bg-green-50 text-green-700" : "border-red-200 bg-red-50 text-red-700"
//             }`}
//           >
//             {notice.msg}
//           </div>
//         )}

//         {/* Create form */}
//         <div className="mb-8 rounded-2xl bg-white p-5 shadow-sm">
//           <h2 className="mb-4 text-lg font-semibold">Create Order</h2>
//           <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-3">
//             <div className="sm:col-span-2">
//               <label className="mb-1 block text-sm font-medium text-gray-700">Product Name</label>
//               <input
//                 ref={productInputRef}
//                 type="text"
//                 value={form.productName}
//                 onChange={(e) => setForm((f) => ({ ...f, productName: e.target.value }))}
//                 placeholder="e.g., Laptop Sleeve"
//                 className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none ring-0 focus:border-black"
//               />
//             </div>

//             <div>
//               <label className="mb-1 block text-sm font-medium text-gray-700">Quantity</label>
//               <input
//                 type="number"
//                 min={1}
//                 value={form.quantity}
//                 onChange={(e) => setForm((f) => ({ ...f, quantity: Number(e.target.value) }))}
//                 className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none ring-0 focus:border-black"
//               />
//             </div>

//             <div className="sm:col-span-3 flex items-center justify-end gap-3">
//               <button
//                 type="button"
//                 onClick={() => setForm({ productName: "", quantity: 1 })}
//                 className="rounded-2xl border border-gray-300 bg-white px-4 py-2 hover:bg-gray-50"
//               >
//                 Reset
//               </button>
//               <button
//                 type="submit"
//                 disabled={submitting}
//                 className="rounded-2xl bg-black px-5 py-2 text-white hover:opacity-90 active:opacity-80 disabled:opacity-60"
//               >
//                 {submitting ? "Creating..." : "Create Order"}
//               </button>
//             </div>
//           </form>
//         </div>

//         {/* Orders table / states */}
//         <div className="rounded-2xl bg-white shadow-sm">
//           <div className="flex items-center justify-between px-5 py-4">
//             <h2 className="text-lg font-semibold">Orders List</h2>
//             {loading ? <span className="text-sm text-gray-500">Loading…</span> : null}
//           </div>

//           {error && (
//             <div className="mx-5 mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
//               {error}
//             </div>
//           )}

//           {!loading && !error && orders.length === 0 ? (
//             <div className="px-5 pb-6 text-sm text-gray-600">No orders yet. Create your first order above.</div>
//           ) : (
//             <div className="overflow-x-auto">
//               <table className="min-w-full border-t border-gray-100 text-left text-sm">
//                 <thead className="bg-gray-50">
//                   <tr className="text-gray-600">
//                     <th className="px-5 py-3 font-medium">Order ID</th>
//                     <th className="px-5 py-3 font-medium">Product</th>
//                     <th className="px-5 py-3 font-medium">Qty</th>
//                     <th className="px-5 py-3 font-medium">Status</th>
//                     <th className="px-5 py-3 font-medium">Date</th>
//                     <th className="px-5 py-3 font-medium"></th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {orders.map((o) => (
//                     <tr key={o._id} className="border-t last:border-b">
//                       <td className="px-5 py-3 font-mono text-xs text-gray-700">{o._id}</td>
//                       <td className="px-5 py-3">{o.productName}</td>
//                       <td className="px-5 py-3">{o.quantity}</td>
//                       <td className="px-5 py-3">
//                         <span className="rounded-full bg-gray-100 px-2 py-1 text-xs capitalize text-gray-700">
//                           {o.status || "placed"}
//                         </span>
//                       </td>
//                       <td className="px-5 py-3">{formatDate(o.createdAt)}</td>
//                       <td className="px-5 py-3">
//                         <button
//                           onClick={() => handleDelete(o._id)}
//                           className="rounded-xl border border-red-300 bg-white px-3 py-1 text-red-600 hover:bg-red-50"
//                           title="Delete order"
//                         >
//                           Delete
//                         </button>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           )}
//         </div>

//         {/* Footer tip */}
//         <p className="mt-6 text-center text-xs text-gray-500">
//           Using <span className="font-medium">Next.js + Tailwind + TypeScript</span>. Configure API via <code>.env.local</code>.
//         </p>
//       </div>
//     </div>
//   );
// }









"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
// import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";

type Order = {
  _id: string;
  productName: string;
  quantity: number;
  status?: "placed" | "cancelled" | "fulfilled" | string;
  createdAt?: string;
};

type CreateOrderInput = {
  productName: string;
  quantity: number;
};

const API_BASE =
  process.env.NEXT_PUBLIC_ORDER_API_URL || "http://localhost:4001";
const API_ROUTES = {
  list: () => `${API_BASE}/orders`,
  create: () => `${API_BASE}/orders`,
  delete: (id: string) => `${API_BASE}/orders/${id}`,
};

async function fetchJSON<T>(
  input: RequestInfo,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

function formatDate(iso?: string) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<CreateOrderInput>({
    productName: "",
    quantity: 1,
  });
  const [submitting, setSubmitting] = useState(false);
  const productInputRef = useRef<HTMLInputElement | null>(null);

  const [notice, setNotice] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);

  const showNotice = (type: "success" | "error", msg: string) => {
    setNotice({ type, msg });
    setTimeout(() => setNotice(null), 3000);
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchJSON<Order[]>(API_ROUTES.list());
      data.sort((a, b) => {
        const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return db - da;
      });
      setOrders(data);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load orders";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.productName.trim()) {
      showNotice("error", "Product name required");
      productInputRef.current?.focus();
      return;
    }
    if (form.quantity <= 0) {
      showNotice("error", "Quantity must be >= 1");
      return;
    }

    try {
      setSubmitting(true);
      const created = await fetchJSON<Order>(API_ROUTES.create(), {
        method: "POST",
        body: JSON.stringify({
          productName: form.productName.trim(),
          quantity: Number(form.quantity),
        }),
      });
      setOrders((prev) => [created, ...prev]);
      setForm({ productName: "", quantity: 1 });
      showNotice("success", "Order created");
      loadOrders();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to create order";
      showNotice("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const toDelete = orders.find((o) => o._id === id);
    const confirmText = `Delete order${
      toDelete?.productName ? `: ${toDelete.productName}` : ""
    }?`;
    if (!window.confirm(confirmText)) return;

    const prev = orders;
    setOrders((list) => list.filter((o) => o._id !== id));

    try {
      await fetchJSON<{ success: boolean }>(API_ROUTES.delete(id), {
        method: "DELETE",
      });
      showNotice("success", "Order deleted");
    } catch (e: unknown) {
      setOrders(prev);
      const msg = e instanceof Error ? e.message : "Failed to delete order";
      showNotice("error", msg);
    }
  };

  const totalCount = orders.length;
  const placedCount = useMemo(
    () =>
      orders.filter((o) => (o.status || "placed") === "placed").length,
    [orders]
  );

  return (
    <div className="min-h-screen bg-muted/30 p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Orders</h1>
            <p className="text-sm text-muted-foreground">
              List • Create • Delete
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Badge variant="outline">Total: {totalCount}</Badge>
            <Badge variant="secondary">Placed: {placedCount}</Badge>
            <Button onClick={loadOrders}>Refresh</Button>
          </div>
        </div>

        {/* Notice */}
        {notice && (
          <Alert
            variant={notice.type === "success" ? "default" : "destructive"}
          >
            <AlertDescription>{notice.msg}</AlertDescription>
          </Alert>
        )}

        {/* Create form */}
        <Card>
          <CardHeader>
            <CardTitle>Create Order</CardTitle>
            <CardDescription>Fill the form to add new order</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleCreate}
              className="grid gap-4 sm:grid-cols-3"
            >
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium">
                  Product Name
                </label>
                <Input
                  ref={productInputRef}
                  value={form.productName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, productName: e.target.value }))
                  }
                  placeholder="e.g., Laptop Sleeve"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Quantity
                </label>
                <Input
                  type="number"
                  min={1}
                  value={form.quantity}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      quantity: Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="sm:col-span-3 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setForm({ productName: "", quantity: 1 })
                  }
                >
                  Reset
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Creating..." : "Create Order"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Orders List */}
        <Card>
          <CardHeader>
            <CardTitle>Orders List</CardTitle>
            <CardDescription>
              {loading ? "Loading orders…" : "All orders displayed below"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {!loading && !error && orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No orders yet. Create your first order above.
              </p>
            ) : (
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((o,index) => (
                      <TableRow key={o._id || index}>
                        <TableCell className="font-mono text-xs">
                          {o._id}
                        </TableCell>
                        <TableCell>{o.productName}</TableCell>
                        <TableCell>{o.quantity}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              o.status === "cancelled"
                                ? "destructive"
                                : o.status === "fulfilled"
                                ? "secondary"
                                : "default"
                            }
                          >
                            {o.status || "placed"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(o.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:bg-red-50"
                            onClick={() => handleDelete(o._id)}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} • Company Order System • Built
          with{" "}
          <span className="font-semibold">
            Next.js + shadcn/ui + Tailwind
          </span>
        </p>
      </div>
    </div>
  );
}
