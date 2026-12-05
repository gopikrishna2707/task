import { AppError } from '../../errors/AppError.js';

/** Business logic. Knows nothing about HTTP or the storage engine. */
export class TaskService {
  #repo;

  constructor({ taskRepository }) {
    this.#repo = taskRepository;
  }

  create(input) {
    return this.#repo.create(input);
  }

  async getById(id) {
    const task = await this.#repo.findById(id);
    if (!task) throw AppError.notFound('Task', id);
    return task;
  }

  async list(query) {
    const { items, total } = await this.#repo.findAll(query);
    return {
      items,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async update(id, patch) {
    const task = await this.#repo.update(id, patch);
    if (!task) throw AppError.notFound('Task', id);
    return task;
  }

  async remove(id) {
    const deleted = await this.#repo.delete(id);
    if (!deleted) throw AppError.notFound('Task', id);
  }
}
