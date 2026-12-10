<?php

namespace App\Models\GeneralMaster\UserMaster;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class UserGroup extends Model
{
    use HasUuids;

    protected $table = 'web_usr_group';

    protected $fillable = ['groupid', 'groupname', 'created_by', 'updated_by'];
}
