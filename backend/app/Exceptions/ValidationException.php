<?php

namespace App\Exceptions;

use Exception;

class ValidationException extends Exception
{
    protected array $errors;

    protected $message = 'Validation failed';

    public function __construct(array $errors, string $message = null, int $code = 422)
    {
        $this->errors = $errors;

        if ($message) {
            $this->message = $message;
        }

        parent::__construct($this->message, $code);
    }

    public function getErrors(): array
    {
        return $this->errors;
    }
}
