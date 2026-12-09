<?php

namespace App\Models\GeneralMaster\SalesOrganization;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Branch extends Model
{
    use HasUuids;

    protected $table = 'gm_org_branch';

    protected $fillable = [
        'br_region',
        'br_entity',
        'br_branch_id',
        'br_branch_desc',
        'br_branch_short',
        'br_branch_add_1',
        'br_branch_add_2',
        'br_branch_add_3',
        'br_city',
        'br_postal_code',
        'br_branch_phone',
        'br_branch_fax',
        'br_branch_email',
        'br_branch_manager',
        'br_branch_admin_head',
        'br_branch_contact_person1',
        'br_branch_cp1_title',
        'br_branch_contact_person2',
        'br_branch_cp2_title1',
        'br_pkp',
        'br_branch_npwp',
        'br_branch_no_pengukuhan_pkp',
        'br_branch_date_pengukuhan_pkp',
        'br_branch_user_define1',
        'br_branch_user_define2',
        'br_last_sequence1',
        'br_last_sequence2',
        'br_min_seq_no',
        'br_max_seq_no',
        'br_gl_entity_initial',
        'br_branch_initial',
        'br_branch_tax_invoice_no',
        'br_remarks',
        'br_pin',
        'br_lat',
        'br_lng',
        'br_branch_txt',
        'br_email_alert',
        'br_main_branch_flag',
        'br_depo_flag',
        'br_branch_user_define3',
        'br_branch_user_define4',
        'br_branch_user_define5',
        'br_branch_user_define6',
        'br_branch_xap_sp',
        'br_branch_xap_bp',
        'br_branch_xap_py',
        'br_branch_xap_sh',
        'br_active_flag',
        'br_nitku',
        'br_rekening1',
        'br_rekening1_desc',
        'br_rekening2',
        'br_rekening2_desc',
        'br_rekening3',
        'br_rekening3_desc',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'br_branch_date_pengukuhan_pkp' => 'date',
            'br_last_sequence1' => 'integer',
            'br_last_sequence2' => 'integer',
        ];
    }
}
