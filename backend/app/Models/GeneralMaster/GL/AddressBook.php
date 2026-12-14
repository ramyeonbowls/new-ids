<?php

namespace App\Models\GeneralMaster\GL;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class AddressBook extends Model
{
    use HasUuids;

    protected $table = 'gl_add_book';

    protected $fillable = ['adb_book_id', 'adb_description', 'adb_type_id', 'created_by', 'updated_by'];
}
