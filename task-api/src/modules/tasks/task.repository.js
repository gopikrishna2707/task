import { randomUUID } from 'node:crypto';

/**
 * In-memory implementation of the repository contract:
 *   create, findById, findAll, update, delete
 * Swap it for a Postgres/Mongo implementation with the same methods
 * and nothing above this layer needs to change.
 */
export class InMemoryTaskRepository {
  #store = new Map();

  async create(data) {
    const now = new Date().toISOString();
    const task = { id: randomUUID(), ...data, createdAt: now, updatedAt: now };
    this.#store.set(task.id, task);
    return task;
  }

  async findById(id) {
    return this.#store.get(id) ?? null;
  }

  async findAll({ status, search, page, limit }) {
    let items = [...this.#store.values()];

    if (status) items = items.filter((t) => t.status === status);
    if (search) {
      const needle = search.toLowerCase();
      items = items.filter(
        (t) =>
          t.title.toLowerCase().includes(needle) ||
          t.description?.toLowerCase().includes(needle),
      );
    }

    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const total = items.length;
    const start = (page - 1) * limit;
    return { items: items.slice(start, start + limit), total };
  }

  async update(id, patch) {
    const existing = this.#store.get(id);
    if (!existing) return null;
    const updated = { ...existing, ...patch, updatedAt: new Date().toISOString() };
    this.#store.set(id, updated);
    return updated;
  }

  async delete(id) {
    return this.#store.delete(id);
  }
}
