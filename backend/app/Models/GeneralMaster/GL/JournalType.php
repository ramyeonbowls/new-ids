<?php

namespace App\Models\GeneralMaster\GL;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class JournalType extends Model
{
    use HasUuids;

    protected $table = 'gl_journal_type_codes';

    protected $fillable = [
        'jtc_journal_type',
        'jtc_journal_type_description',
        'created_by',
        'updated_by',
    ];
}
