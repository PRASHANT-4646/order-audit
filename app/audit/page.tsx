// "use client";

// import React, { useEffect, useState } from "react";

// type AuditLog = {
//   _id: string;
//   action: string;
//   user: string;
//   timestamp: string; // ISO date
//   details?: string;
// };

// const API_BASE =
//   process.env.NEXT_PUBLIC_AUDIT_API_URL || "http://localhost:4003";
// const API_ROUTES = {
//   list: () => `${API_BASE}/audit-logs`,
// };

// async function fetchJSON<T>(url: string): Promise<T> {
//   const res = await fetch(url, { cache: "no-store" });
//   if (!res.ok) {
//     throw new Error(`Failed to fetch: ${res.status}`);
//   }
//   return res.json();
// }

// function formatDate(iso: string) {
//   try {
//     return new Date(iso).toLocaleString();
//   } catch {
//     return iso;
//   }
// }

// export default function AuditLogsPage() {
//   const [logs, setLogs] = useState<AuditLog[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   const loadLogs = async () => {
//     try {
//       setLoading(true);
//       setError(null);
//       const data = await fetchJSON<AuditLog[]>(API_ROUTES.list());
//       // Sort: newest first
//       data.sort(
//         (a, b) =>
//           new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
//       );
//       setLogs(data);
//     } catch (e: unknown) {
//       const msg =
//         e instanceof Error ? e.message : "Failed to load audit logs";
//       setError(msg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadLogs();
//   }, []);

//   return (
//     <div className="min-h-screen bg-gray-50">
//       <div className="mx-auto max-w-7xl px-6 py-10">
//         {/* Header */}
//         <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
//           <div>
//             <h1 className="text-3xl font-bold text-gray-900">Audit Logs</h1>
//             <p className="mt-1 text-sm text-gray-500">
//               Admin Dashboard • Track all activities in real-time
//             </p>
//           </div>
//           <button
//             onClick={loadLogs}
//             className="rounded-xl bg-gradient-to-r from-black to-gray-800 px-6 py-2.5 text-sm font-medium text-white shadow-md transition hover:opacity-90 active:scale-95"
//           >
//             Refresh
//           </button>
//         </div>

//         {/* Error */}
//         {error && (
//           <div className="mb-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm">
//             {error}
//           </div>
//         )}

//         {/* Table */}
//         <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-lg">
//           <table className="min-w-full divide-y divide-gray-200 text-sm">
//             <thead className="bg-gray-100">
//               <tr>
//                 <th className="px-6 py-4 text-left font-semibold text-gray-700">
//                   Action
//                 </th>
//                 <th className="px-6 py-4 text-left font-semibold text-gray-700">
//                   User
//                 </th>
//                 <th className="px-6 py-4 text-left font-semibold text-gray-700">
//                   Timestamp
//                 </th>
//                 <th className="px-6 py-4 text-left font-semibold text-gray-700">
//                   Details
//                 </th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-gray-100">
//               {loading ? (
//                 <tr>
//                   <td
//                     colSpan={4}
//                     className="px-6 py-10 text-center text-gray-500"
//                   >
//                     Loading logs…
//                   </td>
//                 </tr>
//               ) : logs.length === 0 ? (
//                 <tr>
//                   <td
//                     colSpan={4}
//                     className="px-6 py-10 text-center text-gray-500"
//                   >
//                     No logs found.
//                   </td>
//                 </tr>
//               ) : (
//                 logs.map((log) => (
//                   <tr
//                     key={log._id}
//                     className="transition hover:bg-gray-50"
//                   >
//                     <td className="px-6 py-4 font-medium text-gray-900">
//                       {log.action}
//                     </td>
//                     <td className="px-6 py-4 text-gray-700">{log.user}</td>
//                     <td className="px-6 py-4 text-gray-500">
//                       {formatDate(log.timestamp)}
//                     </td>
//                     <td className="px-6 py-4 text-gray-600">
//                       {log.details || "—"}
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* Footer */}
//         <div className="mt-10 flex justify-center">
//           <p className="text-xs text-gray-500">
//             © {new Date().getFullYear()} • Company Audit System • Built with{" "}
//             <span className="font-semibold">Next.js + Tailwind + TypeScript</span>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }



"use client";

import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

type AuditLog = {
  _id: string;
  action: string;
  user: string;
  timestamp: string; // ISO date
  details?: string;
};

const API_BASE =
  process.env.NEXT_PUBLIC_AUDIT_API_URL || "http://localhost:4003";
const API_ROUTES = {
  list: () => `${API_BASE}/audit-logs`,
};

async function fetchJSON<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status}`);
  }
  return res.json();
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filtered, setFiltered] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchJSON<AuditLog[]>(API_ROUTES.list());
      data.sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      setLogs(data);
      setFiltered(data);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load audit logs";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  // filter by search
  useEffect(() => {
    if (!search) {
      setFiltered(logs);
    } else {
      setFiltered(
        logs.filter(
          (log) =>
            log.action.toLowerCase().includes(search.toLowerCase()) ||
            log.user.toLowerCase().includes(search.toLowerCase()) ||
            (log.details || "").toLowerCase().includes(search.toLowerCase())
        )
      );
    }
  }, [search, logs]);

  return (
    <div className="min-h-screen bg-muted/30 p-6">
      <Card className="mx-auto max-w-7xl shadow-lg">
        {/* Header */}
        <CardHeader className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <CardTitle className="text-2xl font-bold">Audit Logs</CardTitle>
            <CardDescription>
              Admin Dashboard • Track all user activities
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Input
              placeholder="Search logs…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-56"
            />
            <Button onClick={loadLogs}>Refresh</Button>
          </div>
        </CardHeader>
        <Separator />

        {/* Error */}
        {error && (
          <div className="m-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Table */}
        <CardContent>
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-32" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-28" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-40" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No logs found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((log) => (
                    <TableRow key={log._id} className="hover:bg-muted/50">
                      <TableCell>
                        <Badge
                          variant={
                            log.action.toLowerCase().includes("delete")
                              ? "destructive"
                              : log.action.toLowerCase().includes("update")
                              ? "secondary"
                              : "default"
                          }
                        >
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="flex items-center gap-2 font-medium">
  {/* <Avatar className="h-8 w-8">
    <AvatarFallback>
      {log.user?.[0]?.toUpperCase() || "U"}
    </AvatarFallback>
  </Avatar> */}
  {log.user.charAt(0).toUpperCase() + log.user.slice(1)}
</TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(log.timestamp)}
                      </TableCell>
                      <TableCell className="text-sm">
                        {log.details || "—"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} • Company Audit System • Built with{" "}
        <span className="font-semibold">Next.js + shadcn/ui + Tailwind</span>
      </p>
    </div>
  );
}
