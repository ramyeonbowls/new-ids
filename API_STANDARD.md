# New IDS Backend API Standard

## Overview

This document describes the standardized API response format for the New IDS backend. All new endpoints should follow this standard, and existing endpoints are being incrementally migrated.

## Response Format

All API responses follow a consistent structure with four main fields:

### Standard Success Response

```json
{
  "success": true,
  "message": null,
  "data": { /* actual data or array */ },
  "meta": null
}
```

### Paginated Response

```json
{
  "success": true,
  "message": null,
  "data": [ /* array of items */ ],
  "meta": {
    "pagination": {
      "current_page": 1,
      "last_page": 5,
      "per_page": 10,
      "total": 50
    }
  }
}
```

### Error Response (Validation Error - HTTP 422)

```json
{
  "success": false,
  "message": "Validation failed",
  "data": null,
  "errors": {
    "email": ["The email field is required"],
    "password": ["The password must be at least 8 characters"]
  }
}
```

### Error Response (Generic Error - HTTP 4xx/5xx)

```json
{
  "success": false,
  "message": "Description of what went wrong",
  "data": null,
  "errors": null
}
```

## Field Descriptions

| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Indicates if the request was successful |
| `message` | string \| null | Optional message (e.g., "Record created successfully") |
| `data` | any | The actual response data (object, array, or null) |
| `meta` | object \| null | Optional metadata (e.g., pagination info) |
| `errors` | object \| null | Validation errors object (only on 422 responses) |

## HTTP Status Codes

| Code | Usage |
|------|-------|
| 200 | GET, PUT - successful request without creation |
| 201 | POST - successful resource creation |
| 204 | DELETE - successful deletion (no body) |
| 400 | Bad Request - malformed data or business logic error |
| 401 | Unauthorized - authentication required |
| 403 | Forbidden - insufficient permissions |
| 404 | Not Found - resource doesn't exist |
| 422 | Validation Failed - input validation error |
| 500 | Internal Server Error - unexpected error |

## API Response Trait

Controllers should extend `BaseController` which includes the `ApiResponse` trait for consistent responses:

```php
<?php

namespace App\Http\Controllers;

use App\Http\Controllers\BaseController;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends BaseController
{
    public function index(Request $request): JsonResponse
    {
        $products = Product::paginate(10);
        
        return $this->paginated(
            $products->items(),
            [
                'current_page' => $products->currentPage(),
                'last_page' => $products->lastPage(),
                'per_page' => $products->perPage(),
                'total' => $products->total(),
            ]
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string'],
            'price' => ['required', 'numeric'],
        ]);

        $product = Product::create($validated);

        return $this->success($product, null, null, 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        
        $validated = $request->validate([
            'name' => ['required', 'string'],
            'price' => ['required', 'numeric'],
        ]);

        $product->update($validated);

        return $this->success($product);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        Product::findOrFail($id)->delete();

        return $this->success(null, 'Product deleted successfully.');
    }
}
```

## ApiResponse Trait Methods

### `success($data, $message, $meta, $code)`

Return a successful response.

```php
// Simple success
return $this->success($product);

// With message
return $this->success($product, 'Product created successfully.', null, 201);

// Just a message (no data)
return $this->success(null, 'Operation completed successfully.');
```

### `paginated($data, $pagination, $message)`

Return a paginated response.

```php
$products = Product::paginate(10);

return $this->paginated(
    $products->items(),
    [
        'current_page' => $products->currentPage(),
        'last_page' => $products->lastPage(),
        'per_page' => $products->perPage(),
        'total' => $products->total(),
    ]
);
```

### `validationError($errors, $message)`

Return a validation error response (422).

```php
return $this->validationError(
    ['email' => ['Email is already taken']],
    'Validation failed'
);
```

### `error($message, $errors, $code)`

Return a generic error response.

```php
return $this->error('Product not found', null, 404);

return $this->error(
    'Database error',
    ['database' => ['Connection failed']],
    500
);
```

## Custom Exceptions

The application includes custom exceptions that are automatically converted to appropriate API responses:

### `DomainException`

Thrown for business logic errors:

```php
<?php

namespace App\Http\Controllers;

use App\Exceptions\DomainException;

class OrderController extends BaseController
{
    public function submit(Request $request, string $id)
    {
        $order = Order::findOrFail($id);
        
        if ($order->status !== 'draft') {
            throw new DomainException('Only draft orders can be submitted.');
        }
        
        // Process...
        
        return $this->success($order, 'Order submitted successfully.');
    }
}
```

Response (HTTP 400):
```json
{
  "success": false,
  "message": "Only draft orders can be submitted.",
  "data": null,
  "errors": null
}
```

### `ValidationException`

Thrown for validation errors:

```php
<?php

namespace App\Http\Controllers;

use App\Exceptions\ValidationException;

class UserController extends BaseController
{
    public function create(Request $request)
    {
        $errors = [];
        
        if (User::where('email', $request->email)->exists()) {
            $errors['email'] = ['Email already exists'];
        }
        
        if (!empty($errors)) {
            throw new ValidationException($errors);
        }
        
        // Create user...
    }
}
```

Response (HTTP 422):
```json
{
  "success": false,
  "message": "Validation failed",
  "data": null,
  "errors": {
    "email": ["Email already exists"]
  }
}
```

## Database Constraint Error Handling

Database constraint violations are automatically caught and converted to appropriate responses:

| SQL Error | HTTP Code | Message |
|-----------|-----------|---------|
| 23505 (unique) | 409 | Data already exists. Please use a unique value. |
| 23503 (foreign key) | 409 | This record is used by another data. Remove or change the related data first. |
| 23502 (not null) | 422 | Required data is missing. Please complete the form. |
| 23514 (check) | 422 | The submitted value does not meet the database rule. |

## Frontend Integration

The frontend automatically adapts to both old and new response formats through the API adapter (`lib/api-adapter.ts`).

### Using the API

```typescript
import { listMasterData, createMasterData, updateMasterData, deleteMasterData } from '@/lib/master-data'

// List with pagination
const response = await listMasterData<Product>('products', new URLSearchParams({
  page: '1',
  per_page: '10',
}))

// The adapter normalizes to:
// { data: [...], current_page, last_page, per_page, total }

// Create
const created = await createMasterData('products', { name: 'New Product', price: 99.99 })

// Update
const updated = await updateMasterData('products', id, { name: 'Updated', price: 149.99 })

// Delete
const deleted = await deleteMasterData('products', id)
```

## Architecture

### Request Flow

```
Request
  ↓
Routes
  ↓
Middleware (AuditMutationMiddleware, Auth, etc.)
  ↓
FormRequest (Validation)
  ↓
Controller (extends BaseController)
  ↓
Service (Business Logic)
  ↓
Repository (Data Access)
  ↓
Model (Database)
  ↓
Resource (Format Response) - Returns through ApiResponse trait
  ↓
Response (JSON with standard format)
```

### Recommended Controller Structure

```php
<?php

namespace App\Http\Controllers\Product;

use App\Http\Controllers\BaseController;
use App\Http\Requests\Product\StoreProductRequest;
use App\Http\Requests\Product\UpdateProductRequest;
use App\Models\Product;
use App\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends BaseController
{
    public function __construct(private ProductService $service)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $products = $this->service->list(
            page: (int) ($request->get('page') ?? 1),
            perPage: (int) ($request->get('per_page') ?? 10),
            search: $request->get('search'),
        );

        return $this->paginated($products['items'], $products['meta']);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = $this->service->create($request->validated());

        return $this->success($product, 'Product created successfully.', null, 201);
    }

    public function update(UpdateProductRequest $request, string $id): JsonResponse
    {
        $product = $this->service->update($id, $request->validated());

        return $this->success($product);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $this->service->delete($id);

        return $this->success(null, 'Product deleted successfully.');
    }
}
```

## Migration Guide

### For Existing Endpoints

Old style:
```php
return response()->json(['data' => $product]);
return response()->json(['message' => 'Success']);
```

New style:
```php
return $this->success($product);
return $this->success(null, 'Success');
```

### For Pagination

Old style:
```php
$paginated = Product::paginate(10);
return response()->json($paginated);
```

New style:
```php
$paginated = Product::paginate(10);
return $this->paginated(
    $paginated->items(),
    [
        'current_page' => $paginated->currentPage(),
        'last_page' => $paginated->lastPage(),
        'per_page' => $paginated->perPage(),
        'total' => $paginated->total(),
    ]
);
```

### For Validation Errors

Old style:
```php
return response()->json(['errors' => $errors], 422);
```

New style:
```php
return $this->validationError($errors);
```

## Testing

When testing API endpoints, expect responses in the new format:

```php
<?php

namespace Tests\Feature;

use Tests\TestCase;

class ProductTest extends TestCase
{
    public function test_list_products()
    {
        $response = $this->getJson('/api/products');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [],
                'meta' => [
                    'pagination' => [
                        'current_page',
                        'last_page',
                        'per_page',
                        'total',
                    ],
                ],
            ]);
    }

    public function test_create_product()
    {
        $response = $this->postJson('/api/products', [
            'name' => 'Test Product',
            'price' => 99.99,
        ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'success',
                'message',
                'data' => [
                    'id',
                    'name',
                    'price',
                ],
                'meta',
            ])
            ->assertJson(['success' => true]);
    }

    public function test_validation_error()
    {
        $response = $this->postJson('/api/products', []);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'message' => 'Validation failed',
            ])
            ->assertJsonStructure([
                'errors' => [
                    'name' => [],
                    'price' => [],
                ],
            ]);
    }
}
```

## FAQ

**Q: Why wrap responses when Laravel already provides response helpers?**
A: The standard format ensures consistency across all endpoints, makes frontend integration simpler, and provides clear success/error indication without relying on HTTP status codes alone.

**Q: Is the old format still supported?**
A: Yes! The frontend adapter automatically normalizes both old and new formats. This allows incremental migration of endpoints.

**Q: How do I know if an endpoint uses the new format?**
A: Check if the response has a `success` field. If it does, it's the new format.

**Q: Can I add custom metadata to responses?**
A: Yes, pass additional fields via the `$meta` parameter to the `success()` or `paginated()` methods.

## Related Documentation

- [BACKEND-AGENTS.md](./BACKEND-AGENTS.md) - Backend development guidelines
- [Bootstrap configuration](./bootstrap/app.php) - Exception handling setup
- [Base Controller](./app/Http/Controllers/BaseController.php)
- [API Adapter](../frontend/src/lib/api-adapter.ts)
