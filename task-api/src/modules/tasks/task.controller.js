/** HTTP adapter: translates requests into service calls and results into responses. */
export const createTaskController = (taskService) => ({
  async create(req, res) {
    const task = await taskService.create(req.valid.body);
    res.status(201).location(`${req.baseUrl}/${task.id}`).json({ data: task });
  },

  async list(req, res) {
    const { items, meta } = await taskService.list(req.valid.query);
    res.json({ data: items, meta });
  },

  async getById(req, res) {
    res.json({ data: await taskService.getById(req.valid.params.id) });
  },

  async update(req, res) {
    const task = await taskService.update(req.valid.params.id, req.valid.body);
    res.json({ data: task });
  },

  async remove(req, res) {
    await taskService.remove(req.valid.params.id);
    res.status(204).end();
  },
});
