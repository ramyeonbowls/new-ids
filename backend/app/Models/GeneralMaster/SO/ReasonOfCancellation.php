<?php

namespace App\Models\GeneralMaster\SO;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ReasonOfCancellation extends Model
{
    use HasUuids;

    protected $table = 'gm_so_reason';

    protected $fillable = ['kode', 'ket', 'remark_flag', 'created_by', 'updated_by'];
}
