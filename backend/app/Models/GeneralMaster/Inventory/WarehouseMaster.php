<?php

namespace App\Models\GeneralMaster\Inventory;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class WarehouseMaster extends Model
{
    use HasUuids;

    protected $table = 'im_wh_loc';

    protected $fillable = [
        'wh_region',
        'wh_entity',
        'wh_branch_id',
        'wh_loc_id1',
        'wh_loc_id2',
        'wh_loc_name',
        'wh_loc_short',
        'wh_loc_remark',
        'wh_loc_addr1',
        'wh_loc_addr2',
        'wh_loc_addr3',
        'wh_loc_addr4',
        'wh_zip_code',
        'wh_city',
        'wh_province',
        'wh_district',
        'wh_village',
        'wh_loc_phone',
        'wh_loc_fax',
        'wh_loc_email',
        'wh_loc_manager',
        'wh_loc_contact_person1',
        'wh_loc_cp1_title',
        'wh_loc_type',
        'wh_loc_flag_ship',
        'wh_loc_flag_rec_po',
        'wh_loc_flag_rec_non_po',
        'wh_loc_flag_physical',
        'wh_loc_flag_manual_txn_entry',
        'wh_loc_flag_transfer',
        'wh_flag_minus_onhand',
        'wh_loc_transit_id1',
        'wh_loc_transit_id2',
        'wh_loc_damage_id1',
        'wh_loc_damage_id2',
        'wh_loc_txn_date',
        'wh_loc_week_closing',
        'wh_loc_month_closing',
        'wh_loc_year_closing',
        'wh_loc_flag_disposal',
        'wh_flag_closing',
        'created_by',
        'updated_by',
    ];
}
