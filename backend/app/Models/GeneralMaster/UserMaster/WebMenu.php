<?php

namespace App\Models\GeneralMaster\UserMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class WebMenu extends Model
{
    use HasUuids;

    protected $table = 'web_menu';

    protected $fillable = [
        'previd',
        'level',
        'menu',
        'mlink',
        'menufn',
        'menuseq',
        'menupd',
        'sts',
        'tcode',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'previd' => 'integer',
            'level' => 'integer',
            'menuseq' => 'integer',
        ];
    }
}
