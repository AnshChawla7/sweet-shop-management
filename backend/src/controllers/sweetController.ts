import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { SweetModel, CreateSweetDto, UpdateSweetDto } from '../models/Sweet';

export class SweetController {
  static create(req: AuthRequest, res: Response): void {
    try {
      const sweetData: CreateSweetDto = req.body;
      
      // Validation
      if (!sweetData.name || !sweetData.category || sweetData.price === undefined) {
        res.status(400).json({ error: 'Name, category, and price are required' });
        return;
      }

      if (sweetData.price < 0) {
        res.status(400).json({ error: 'Price must be non-negative' });
        return;
      }

      const sweet = SweetModel.create(sweetData);
      res.status(201).json(sweet);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static getAll(req: AuthRequest, res: Response): void {
    try {
      const sweets = SweetModel.findAll();
      res.status(200).json(sweets);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static search(req: AuthRequest, res: Response): void {
    try {
      const { q, category, minPrice, maxPrice } = req.query;
      
      const sweets = SweetModel.search(
        q as string || '',
        category as string,
        minPrice ? parseFloat(minPrice as string) : undefined,
        maxPrice ? parseFloat(maxPrice as string) : undefined
      );
      
      res.status(200).json(sweets);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static update(req: AuthRequest, res: Response): void {
    try {
      const id = parseInt(req.params.id);
      const sweetData: UpdateSweetDto = req.body;

      if (sweetData.price !== undefined && sweetData.price < 0) {
        res.status(400).json({ error: 'Price must be non-negative' });
        return;
      }

      if (sweetData.quantity !== undefined && sweetData.quantity < 0) {
        res.status(400).json({ error: 'Quantity must be non-negative' });
        return;
      }

      const sweet = SweetModel.update(id, sweetData);
      if (!sweet) {
        res.status(404).json({ error: 'Sweet not found' });
        return;
      }

      res.status(200).json(sweet);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static delete(req: AuthRequest, res: Response): void {
    try {
      const id = parseInt(req.params.id);
      const deleted = SweetModel.delete(id);
      
      if (!deleted) {
        res.status(404).json({ error: 'Sweet not found' });
        return;
      }

      res.status(200).json({ message: 'Sweet deleted successfully' });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static purchase(req: AuthRequest, res: Response): void {
    try {
      const id = parseInt(req.params.id);
      const sweet = SweetModel.findById(id);

      if (!sweet) {
        res.status(404).json({ error: 'Sweet not found' });
        return;
      }

      if (sweet.quantity <= 0) {
        res.status(400).json({ error: 'Sweet is out of stock' });
        return;
      }

      const updated = SweetModel.updateQuantity(id, -1);
      res.status(200).json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  static restock(req: AuthRequest, res: Response): void {
    try {
      const id = parseInt(req.params.id);
      const { quantity } = req.body;

      if (!quantity || quantity <= 0) {
        res.status(400).json({ error: 'Valid quantity is required' });
        return;
      }

      const sweet = SweetModel.findById(id);
      if (!sweet) {
        res.status(404).json({ error: 'Sweet not found' });
        return;
      }

      const updated = SweetModel.updateQuantity(id, quantity);
      res.status(200).json(updated);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
