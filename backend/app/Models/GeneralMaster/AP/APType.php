<?php

namespace App\Models\GeneralMaster\AP;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class APType extends Model
{
    use HasUuids;

    protected $table = 'ap_type';

    protected $fillable = ['aty_type', 'aty_description', 'aty_flag', 'created_by', 'updated_by'];
}
