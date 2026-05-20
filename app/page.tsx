"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Wallet, TrendingUp, TrendingDown } from "lucide-react";

import {
  createTransaction,
  deleteTransaction as deleteTransactionFromDb,
  getTransactions,
} from "./actions";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

type Transaction = {
  id: string;
  date: string;
  description: string;
  type: "income" | "expense";
  amount: number;
  category: string;
};

const STORAGE_KEY = "finance-tracker-data-v1";

export default function PersonalFinanceTracker() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    description: "",
    type: "income",
    amount: "",
    category: "Umum",
  });

  const [selectedMonth, setSelectedMonth] = useState(
  new Date().toISOString().slice(0, 7)
);

const filteredTransactions = transactions.filter((t) =>
  t.date.startsWith(selectedMonth)
);

 useEffect(() => {
  async function load() {
    const data = await getTransactions();

    setTransactions(
  data.map((t) => ({
    ...t,
    date: new Date(t.date).toISOString().slice(0, 10),
    type: t.type as "income" | "expense",
  }))
);
  }

  load();
}, []);

  

  const summary = useMemo(() => {
  const income = filteredTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = filteredTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expense,
    balance: income - expense,
  };
}, [filteredTransactions]);

  const chartData = [
  {
    name: "Pemasukan",
    value: summary.income,
  },
  {
    name: "Pengeluaran",
    value: summary.expense,
  },
];

  const formatCurrency = (value: string | number | bigint) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(value));

  const addTransaction = async () => {
  if (!form.description || !form.amount) return;

  await createTransaction({
    date: form.date,
    description: form.description,
    category: form.category,
    type: form.type,
    amount: Number(form.amount),
  });

  window.location.reload();
};

   

  const deleteTransaction = async (id: string) => {
  await deleteTransactionFromDb(id);
  window.location.reload();
};
const exportToExcel = () => {
  const data = filteredTransactions.map((t) => ({
    Tanggal: t.date,
    Keterangan: t.description,
    Kategori: t.category,
    Jenis: t.type === "income" ? "Pemasukan" : "Pengeluaran",
    Jumlah: t.amount,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Transaksi");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const file = new Blob([excelBuffer], {
    type:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
  });

  saveAs(file, `laporan-${selectedMonth}.xlsx`);
};

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Control Money</h1>
          <p className="text-zinc-600">Catat pemasukan dan pengeluaran harian Anda.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <SummaryCard
            title="Saldo"
            value={formatCurrency(summary.balance)}
            icon={Wallet}
          />
          <SummaryCard
            title="Pemasukan"
            value={formatCurrency(summary.income)}
            icon={TrendingUp}
          />
          <SummaryCard
            title="Pengeluaran"
            value={formatCurrency(summary.expense)}
            icon={TrendingDown}
          />
        </div>

        <Card className="rounded-2xl shadow-sm">
  <CardHeader>
    <CardTitle>Grafik Keuangan</CardTitle>
  </CardHeader>
  <CardContent>
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip
           formatter={(value) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(Number(value ?? 0))
  }
/>


          <Bar dataKey="value" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </CardContent>
</Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <Card className="rounded-2xl shadow-sm">
  <CardHeader>
    <CardTitle>Filter Bulan</CardTitle>
  </CardHeader>
  <CardContent>
    <Input
      type="month"
      value={selectedMonth}
      onChange={(e) => setSelectedMonth(e.target.value)}
    />
    <Button onClick={exportToExcel} className=" ws full "></Button>
      Export ke Excel
  </CardContent>
</Card>
            <CardTitle>Tambah Transaksi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-5 gap-4">
              <div>
                <Label>Tanggal</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
              <div>
                <Label>Keterangan</Label>
                <Input
                  placeholder="Contoh: Gaji"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Kategori</Label>
                <Input
                  placeholder="Contoh: Makanan"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                />
              </div>
              <div>
                <Label>Jumlah</Label>
                <Input
                  type="number"
                  placeholder="100000"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </div>
              <div>
                <Label>Jenis</Label>
                <select
                  className="w-full border rounded-md h-10 px-3"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="income">Pemasukan</option>
                  <option value="expense">Pengeluaran</option>
                </select>
              </div>
            </div>

            <Button className="mt-4" onClick={addTransaction}>
              Simpan Transaksi
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle>Riwayat Transaksi</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredTransactions.length === 0 ? (
              <p className="text-zinc-500">Belum ada transaksi.</p>
            ) : (
              <div className="space-y-3">
                {filteredTransactions.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between border rounded-xl p-4"
                  >
                    <div>
                      <p className="font-medium">{t.description}</p>
                      <p className="text-sm text-zinc-500">
                        {t.date} • {t.category}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                        className={`font-semibold ${
                          t.type === "income"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {t.type === "income" ? "+" : "-"}
                        {formatCurrency(t.amount)}
                      </span>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteTransaction(t.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

function SummaryCard({ title, value, icon: Icon }: { title: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-500">{title}</p>
          <p className="text-2xl font-bold mt-1">{value}</p>
        </div>
        <Icon className="w-8 h-8 text-zinc-400" />
      </CardContent>
    </Card>
  );
}
