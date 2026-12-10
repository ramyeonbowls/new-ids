<?php

namespace App\Models\GeneralMaster\UserMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class UserGroupAcl extends Model
{
    use HasUuids;

    protected $table = 'web_usr_group_acl';

    protected $fillable = ['menuid', 'groupid', 'created_by', 'updated_by'];

    protected function casts(): array
    {
        return ['menuid' => 'integer'];
    }
}
