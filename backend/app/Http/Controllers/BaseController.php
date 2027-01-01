<?php

namespace App\Http\Controllers;

use App\Traits\ApiResponse;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;
use Illuminate\Routing\Controller as BaseController_;

class BaseController extends BaseController_
{
    use AuthorizesRequests;
    use ValidatesRequests;
    use ApiResponse;
}
