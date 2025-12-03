"use client"

import { Matrix } from "@/lib/playfair"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface KeyMatrixProps {
  matrix: Matrix | null
}

export function KeyMatrix({ matrix }: KeyMatrixProps) {
  if (!matrix) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg sm:text-xl font-semibold">
          5×5 Key Matrix
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex justify-center">
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: "repeat(5, 50px)" }}
          >
            {matrix.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className="flex h-12 w-12 items-center justify-center rounded-md border bg-muted font-bold text-foreground"
                >
                  {cell}
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

