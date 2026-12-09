<?php

namespace App\Models\GeneralMaster\SalesOrganization;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Entity extends Model
{
    use HasUuids;

    protected $table = 'gm_org_entity';

    protected $fillable = [
        'ge_region_id',
        'ge_entity_id',
        'ge_entity_desc',
        'ge_address_1',
        'ge_address_2',
        'ge_address_3',
        'ge_city',
        'ge_postal_code',
        'ge_phone',
        'ge_fax',
        'ge_email',
        'ge_ptc1',
        'ge_title1',
        'ge_ptc2',
        'ge_title2',
        'ge_npwp',
        'ge_user_defined1',
        'ge_user_defined2',
        'ge_user_defined3',
        'ge_user_defined4',
        'ge_no_pengukuhan',
        'ge_tgl_pengukuhan',
        'ge_tax_invoice_no',
        'ge_remark',
        'ge_branch_flag',
        'ge_division_flag',
        'ge_department_flag',
        'ge_filler_flag',
        'ge_entity_default',
        'ge_analisys_flag',
        'ge_presdir',
        'ge_manager_name',
        'ge_pin',
        'ge_lat',
        'ge_lng',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'ge_tgl_pengukuhan' => 'datetime',
        ];
    }
}
