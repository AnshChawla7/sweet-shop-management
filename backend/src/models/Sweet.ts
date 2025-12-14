import db from '../database/database';

export interface Sweet {
  id: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export interface CreateSweetDto {
  name: string;
  category: string;
  price: number;
  quantity?: number;
}

export interface UpdateSweetDto {
  name?: string;
  category?: string;
  price?: number;
  quantity?: number;
}

export class SweetModel {
  static findAll(): Sweet[] {
    const stmt = db.prepare('SELECT * FROM sweets ORDER BY created_at DESC');
    return stmt.all() as Sweet[];
  }

  static findById(id: number): Sweet | undefined {
    const stmt = db.prepare('SELECT * FROM sweets WHERE id = ?');
    return stmt.get(id) as Sweet | undefined;
  }

  static search(query: string, category?: string, minPrice?: number, maxPrice?: number): Sweet[] {
    let sql = 'SELECT * FROM sweets WHERE 1=1';
    const params: any[] = [];

    if (query) {
      sql += ' AND name LIKE ?';
      params.push(`%${query}%`);
    }

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (minPrice !== undefined) {
      sql += ' AND price >= ?';
      params.push(minPrice);
    }

    if (maxPrice !== undefined) {
      sql += ' AND price <= ?';
      params.push(maxPrice);
    }

    sql += ' ORDER BY created_at DESC';
    const stmt = db.prepare(sql);
    return stmt.all(...params) as Sweet[];
  }

  static create(sweetData: CreateSweetDto): Sweet {
    const stmt = db.prepare(
      'INSERT INTO sweets (name, category, price, quantity) VALUES (?, ?, ?, ?)'
    );
    const quantity = sweetData.quantity ?? 0;
    const result = stmt.run(
      sweetData.name,
      sweetData.category,
      sweetData.price,
      quantity
    );
    const sweet = this.findById(result.lastInsertRowid as number);
    if (!sweet) throw new Error('Failed to create sweet');
    return sweet;
  }

  static update(id: number, sweetData: UpdateSweetDto): Sweet | undefined {
    const updates: string[] = [];
    const params: any[] = [];

    if (sweetData.name !== undefined) {
      updates.push('name = ?');
      params.push(sweetData.name);
    }
    if (sweetData.category !== undefined) {
      updates.push('category = ?');
      params.push(sweetData.category);
    }
    if (sweetData.price !== undefined) {
      updates.push('price = ?');
      params.push(sweetData.price);
    }
    if (sweetData.quantity !== undefined) {
      updates.push('quantity = ?');
      params.push(sweetData.quantity);
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    const stmt = db.prepare(
      `UPDATE sweets SET ${updates.join(', ')} WHERE id = ?`
    );
    stmt.run(...params);
    return this.findById(id);
  }

  static delete(id: number): boolean {
    const stmt = db.prepare('DELETE FROM sweets WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  static updateQuantity(id: number, change: number): Sweet | undefined {
    const stmt = db.prepare(
      'UPDATE sweets SET quantity = quantity + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
    );
    stmt.run(change, id);
    return this.findById(id);
  }
}
