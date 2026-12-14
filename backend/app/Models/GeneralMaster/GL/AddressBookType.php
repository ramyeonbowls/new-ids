<?php

namespace App\Models\GeneralMaster\GL;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class AddressBookType extends Model
{
    use HasUuids;

    protected $table = 'gl_add_book_type';

    protected $fillable = ['adb_type_id', 'adb_type_description', 'created_by', 'updated_by'];
}
