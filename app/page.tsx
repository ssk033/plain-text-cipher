"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Header } from "@/components/header"
import { KeyMatrix } from "@/components/key-matrix"
import { encrypt, decrypt, type PlayfairResult } from "@/lib/playfair"

export default function Home() {
  const [key, setKey] = useState("")
  const [text, setText] = useState("")
  const [result, setResult] = useState<PlayfairResult | null>(null)
  const [mode, setMode] = useState<"encrypt" | "decrypt" | null>(null)
  const [matrix, setMatrix] = useState<string[][] | null>(null)

  const handleGenerateMatrix = () => {
    if (!key.trim()) {
      alert("Please enter a key")
      return
    }
    const generatedMatrix = encrypt(key, "A").matrix
    setMatrix(generatedMatrix)
    setResult(null)
    setMode(null)
  }

  const handleEncrypt = () => {
    if (!key.trim()) {
      alert("Please enter a key")
      return
    }
    if (!text.trim()) {
      alert("Please enter plaintext")
      return
    }
    const encrypted = encrypt(key, text)
    setResult(encrypted)
    setMatrix(encrypted.matrix)
    setMode("encrypt")
  }

  const handleDecrypt = () => {
    if (!key.trim()) {
      alert("Please enter a key")
      return
    }
    if (!text.trim()) {
      alert("Please enter ciphertext")
      return
    }
    const decrypted = decrypt(key, text)
    setResult(decrypted)
    setMatrix(decrypted.matrix)
    setMode("decrypt")
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-6 sm:py-8">
        <div className="mx-auto max-w-4xl space-y-6">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl sm:text-2xl font-semibold">
                Input
              </CardTitle>
              <CardDescription>
                Enter your key and text to encrypt or decrypt
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="key" className="text-sm font-medium">
                  Key
                </label>
                <Input
                  id="key"
                  placeholder="Enter key (e.g., MONARCHY)"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="text" className="text-sm font-medium">
                  {mode === "decrypt" ? "Ciphertext" : "Plaintext"}
                </label>
                <Textarea
                  id="text"
                  placeholder={mode === "decrypt" ? "Enter ciphertext" : "Enter plaintext (e.g., BALLOON)"}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={4}
                />
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
                <Button onClick={handleGenerateMatrix} variant="outline" className="w-full sm:w-auto">
                  Generate Key Matrix
                </Button>
                <Button onClick={handleEncrypt} variant="default" className="w-full sm:w-auto">
                  Encrypt
                </Button>
                <Button onClick={handleDecrypt} variant="secondary" className="w-full sm:w-auto">
                  Decrypt
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Output Section */}
          {matrix && (
            <div className="space-y-6">
              <KeyMatrix matrix={matrix} />

              {result && (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg sm:text-xl font-semibold">
                        Digraph Pairs
                      </CardTitle>
                      <CardDescription>
                        {mode === "encrypt" ? "Preprocessed plaintext pairs" : "Ciphertext pairs"}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {result.digraphs.map((digraph, index) => (
                          <span
                            key={index}
                            className="rounded-md bg-muted px-3 py-1.5 font-mono text-sm font-semibold"
                          >
                            {digraph}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg sm:text-xl font-semibold">
                        {mode === "encrypt" ? "Encrypted Output" : "Decrypted Output"}
                      </CardTitle>
                      <CardDescription>
                        {mode === "encrypt"
                          ? "Your encrypted ciphertext"
                          : "Your decrypted plaintext"}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="rounded-md bg-muted p-4">
                        <p className="font-mono text-base sm:text-lg font-semibold break-all">{result.output}</p>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
