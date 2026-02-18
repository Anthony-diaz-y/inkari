"use client";

import { Card } from "@/components/ui/card";

export const CustomizableProductsSkeleton = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header */}
      <div>
        <div className="h-8 w-64 bg-gray-200 rounded mb-2"></div>
        <div className="h-4 w-96 bg-gray-100 rounded"></div>
      </div>

      {/* Filtros */}
      <div className="flex gap-4">
        <div className="flex-1 h-10 bg-gray-100 rounded"></div>
        <div className="w-48 h-10 bg-gray-100 rounded"></div>
        <div className="w-48 h-10 bg-gray-200 rounded"></div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 bg-gray-50"><div className="h-16"></div></Card>
        <Card className="p-5 bg-gray-50"><div className="h-16"></div></Card>
        <Card className="p-5 bg-gray-50"><div className="h-16"></div></Card>
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-5">
            <div className="flex gap-4">
              <div className="h-20 w-20 bg-gray-200 rounded-xl flex-shrink-0"></div>
              <div className="flex-1 space-y-3">
                <div className="h-6 w-48 bg-gray-200 rounded"></div>
                <div className="h-4 w-32 bg-gray-100 rounded"></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-20 bg-orange-50 rounded-lg border border-orange-100"></div>
                  <div className="h-20 bg-blue-50 rounded-lg border border-blue-100"></div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
