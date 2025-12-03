export type Matrix = string[][]

export interface PlayfairResult {
  matrix: Matrix
  digraphs: string[]
  steps: string[]
  output: string
}

/**
 * Generate a 5x5 Playfair cipher key matrix from a key string
 */
export function generateKeyMatrix(key: string): Matrix {
  // Convert to uppercase and replace J with I
  let processedKey = key.toUpperCase().replace(/J/g, "I")
  
  // Remove non-alphabetic characters
  processedKey = processedKey.replace(/[^A-Z]/g, "")
  
  // Remove duplicates while preserving order
  const seen = new Set<string>()
  const uniqueKey: string[] = []
  for (const char of processedKey) {
    if (!seen.has(char)) {
      seen.add(char)
      uniqueKey.push(char)
    }
  }
  
  // Create alphabet without J
  const alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ"
  
  // Fill remaining letters
  const matrixChars: string[] = [...uniqueKey]
  for (const char of alphabet) {
    if (!seen.has(char)) {
      matrixChars.push(char)
    }
  }
  
  // Create 5x5 matrix
  const matrix: Matrix = []
  for (let i = 0; i < 5; i++) {
    matrix.push(matrixChars.slice(i * 5, (i + 1) * 5))
  }
  
  return matrix
}

/**
 * Find the position of a character in the matrix
 */
function findPosition(matrix: Matrix, char: string): [number, number] | null {
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      if (matrix[row][col] === char) {
        return [row, col]
      }
    }
  }
  return null
}

/**
 * Preprocess plaintext for Playfair cipher
 */
export function preprocessText(text: string): string[] {
  // Remove spaces and convert to uppercase
  let processed = text.toUpperCase().replace(/\s/g, "")
  
  // Replace J with I
  processed = processed.replace(/J/g, "I")
  
  // Remove non-alphabetic characters
  processed = processed.replace(/[^A-Z]/g, "")
  
  // Split into digraphs, handling same-letter pairs
  const digraphs: string[] = []
  let i = 0
  
  while (i < processed.length) {
    if (i === processed.length - 1) {
      // Odd length, add X
      digraphs.push(processed[i] + "X")
      break
    }
    
    const char1 = processed[i]
    const char2 = processed[i + 1]
    
    if (char1 === char2) {
      // Same letters, insert X
      digraphs.push(char1 + "X")
      i += 1
    } else {
      digraphs.push(char1 + char2)
      i += 2
    }
  }
  
  return digraphs
}

/**
 * Encrypt a digraph using the Playfair cipher
 */
function encryptDigraph(matrix: Matrix, digraph: string): string {
  const [char1, char2] = digraph.split("")
  const pos1 = findPosition(matrix, char1)
  const pos2 = findPosition(matrix, char2)
  
  if (!pos1 || !pos2) {
    return digraph
  }
  
  const [row1, col1] = pos1
  const [row2, col2] = pos2
  
  let newChar1: string
  let newChar2: string
  
  if (row1 === row2) {
    // Same row: take letter to the right (wrap around)
    newChar1 = matrix[row1][(col1 + 1) % 5]
    newChar2 = matrix[row2][(col2 + 1) % 5]
  } else if (col1 === col2) {
    // Same column: take letter below (wrap around)
    newChar1 = matrix[(row1 + 1) % 5][col1]
    newChar2 = matrix[(row2 + 1) % 5][col2]
  } else {
    // Rectangle: use opposite corners
    newChar1 = matrix[row1][col2]
    newChar2 = matrix[row2][col1]
  }
  
  return newChar1 + newChar2
}

/**
 * Decrypt a digraph using the Playfair cipher
 */
function decryptDigraph(matrix: Matrix, digraph: string): string {
  const [char1, char2] = digraph.split("")
  const pos1 = findPosition(matrix, char1)
  const pos2 = findPosition(matrix, char2)
  
  if (!pos1 || !pos2) {
    return digraph
  }
  
  const [row1, col1] = pos1
  const [row2, col2] = pos2
  
  let newChar1: string
  let newChar2: string
  
  if (row1 === row2) {
    // Same row: take letter to the left (wrap around)
    newChar1 = matrix[row1][(col1 + 4) % 5]
    newChar2 = matrix[row2][(col2 + 4) % 5]
  } else if (col1 === col2) {
    // Same column: take letter above (wrap around)
    newChar1 = matrix[(row1 + 4) % 5][col1]
    newChar2 = matrix[(row2 + 4) % 5][col2]
  } else {
    // Rectangle: use opposite corners (same as encryption)
    newChar1 = matrix[row1][col2]
    newChar2 = matrix[row2][col1]
  }
  
  return newChar1 + newChar2
}

/**
 * Encrypt plaintext using Playfair cipher
 */
export function encrypt(key: string, plaintext: string): PlayfairResult {
  const matrix = generateKeyMatrix(key)
  const digraphs = preprocessText(plaintext)
  const steps: string[] = []
  const encryptedDigraphs: string[] = []
  
  steps.push(`Generated 5×5 key matrix from key: "${key}"`)
  steps.push(`Preprocessed plaintext into ${digraphs.length} digraph pairs`)
  
  for (const digraph of digraphs) {
    const encrypted = encryptDigraph(matrix, digraph)
    encryptedDigraphs.push(encrypted)
    
    const [char1, char2] = digraph.split("")
    const pos1 = findPosition(matrix, char1)!
    const pos2 = findPosition(matrix, char2)!
    const [row1, col1] = pos1
    const [row2, col2] = pos2
    
    if (row1 === row2) {
      steps.push(`${digraph} → Same row → Shift right → ${encrypted}`)
    } else if (col1 === col2) {
      steps.push(`${digraph} → Same column → Shift down → ${encrypted}`)
    } else {
      steps.push(`${digraph} → Rectangle → Opposite corners → ${encrypted}`)
    }
  }
  
  const output = encryptedDigraphs.join(" ")
  
  return {
    matrix,
    digraphs,
    steps,
    output,
  }
}

/**
 * Decrypt ciphertext using Playfair cipher
 */
export function decrypt(key: string, ciphertext: string): PlayfairResult {
  const matrix = generateKeyMatrix(key)
  // For decryption, split ciphertext into digraphs (assuming space-separated or pairs)
  let processed = ciphertext.toUpperCase().replace(/\s/g, "")
  
  // Split into digraphs
  const digraphs: string[] = []
  for (let i = 0; i < processed.length; i += 2) {
    if (i + 1 < processed.length) {
      digraphs.push(processed[i] + processed[i + 1])
    } else {
      digraphs.push(processed[i] + "X")
    }
  }
  
  const steps: string[] = []
  const decryptedDigraphs: string[] = []
  
  steps.push(`Generated 5×5 key matrix from key: "${key}"`)
  steps.push(`Split ciphertext into ${digraphs.length} digraph pairs`)
  
  for (const digraph of digraphs) {
    const decrypted = decryptDigraph(matrix, digraph)
    decryptedDigraphs.push(decrypted)
    
    const [char1, char2] = digraph.split("")
    const pos1 = findPosition(matrix, char1)!
    const pos2 = findPosition(matrix, char2)!
    const [row1, col1] = pos1
    const [row2, col2] = pos2
    
    if (row1 === row2) {
      steps.push(`${digraph} → Same row → Shift left → ${decrypted}`)
    } else if (col1 === col2) {
      steps.push(`${digraph} → Same column → Shift up → ${decrypted}`)
    } else {
      steps.push(`${digraph} → Rectangle → Opposite corners → ${decrypted}`)
    }
  }
  
  const output = decryptedDigraphs.join("")
  
  return {
    matrix,
    digraphs,
    steps,
    output,
  }
}

