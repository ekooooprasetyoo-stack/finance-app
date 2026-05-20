"use server";

import { prisma } from "@/lib/prisma";

export async function getTransactions() {
  return prisma.transaction.findMany({
    orderBy: {
      date: "desc",
    },
  });
}

export async function createTransaction(data: {
  date: string;
  description: string;
  category: string;
  type: string;
  amount: number;
}) {
  await prisma.transaction.create({
    data: {
      date: new Date(data.date),
      description: data.description,
      category: data.category,
      type: data.type,
      amount: data.amount,
    },
  });
}

export async function deleteTransaction(id: string) {
  await prisma.transaction.delete({
    where: { id },
  });
}