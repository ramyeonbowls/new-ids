<?php

namespace App\Repositories;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Pagination\Paginator;

abstract class BaseRepository
{
    protected Model $model;

    public function __construct(Model $model)
    {
        $this->model = $model;
    }

    /**
     * Get all records with pagination
     */
    public function paginate(int $perPage = 15, int $page = 1): Paginator
    {
        return $this->model->paginate($perPage, ['*'], 'page', $page);
    }

    /**
     * Find a record by ID
     */
    public function findById(mixed $id): ?Model
    {
        return $this->model->find($id);
    }

    /**
     * Find a record or fail
     */
    public function findByIdOrFail(mixed $id): Model
    {
        return $this->model->findOrFail($id);
    }

    /**
     * Create a new record
     */
    public function create(array $attributes): Model
    {
        return $this->model->create($attributes);
    }

    /**
     * Update a record
     */
    public function update(Model $model, array $attributes): bool
    {
        return $model->update($attributes);
    }

    /**
     * Delete a record
     */
    public function delete(Model $model): bool
    {
        return $model->delete();
    }

    /**
     * Get the model instance
     */
    public function getModel(): Model
    {
        return $this->model;
    }

    /**
     * Set the model instance
     */
    public function setModel(Model $model): void
    {
        $this->model = $model;
    }
}
