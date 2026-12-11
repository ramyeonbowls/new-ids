<?php

namespace App\Http\Controllers\GeneralMaster\Inventory;

use App\Http\Controllers\GeneralMaster\ServerMasterController;
use App\Models\GeneralMaster\Inventory\WarehouseMaster;

class WarehouseMasterController extends ServerMasterController
{
    protected string $modelClass = WarehouseMaster::class;

    protected array $fields = ['wh_region', 'wh_entity', 'wh_branch_id', 'wh_loc_id1', 'wh_loc_id2', 'wh_loc_name', 'wh_loc_short', 'wh_loc_remark', 'wh_loc_addr1', 'wh_loc_addr2', 'wh_loc_addr3', 'wh_loc_addr4', 'wh_zip_code', 'wh_city', 'wh_province', 'wh_district', 'wh_village', 'wh_loc_phone', 'wh_loc_fax', 'wh_loc_email', 'wh_loc_manager', 'wh_loc_contact_person1', 'wh_loc_cp1_title', 'wh_loc_type', 'wh_loc_flag_ship', 'wh_loc_flag_rec_po', 'wh_loc_flag_rec_non_po', 'wh_loc_flag_physical', 'wh_loc_flag_manual_txn_entry', 'wh_loc_flag_transfer', 'wh_flag_minus_onhand', 'wh_loc_transit_id1', 'wh_loc_transit_id2', 'wh_loc_damage_id1', 'wh_loc_damage_id2', 'wh_loc_txn_date', 'wh_loc_week_closing', 'wh_loc_month_closing', 'wh_loc_year_closing', 'wh_loc_flag_disposal', 'wh_flag_closing'];

    protected array $searchable = ['wh_region', 'wh_entity', 'wh_branch_id', 'wh_loc_id1', 'wh_loc_id2', 'wh_loc_name', 'wh_loc_short', 'wh_loc_remark', 'wh_loc_addr1', 'wh_loc_addr2', 'wh_loc_addr3', 'wh_loc_addr4', 'wh_zip_code', 'wh_city', 'wh_province', 'wh_district', 'wh_village', 'wh_loc_phone', 'wh_loc_fax', 'wh_loc_email', 'wh_loc_manager', 'wh_loc_contact_person1', 'wh_loc_cp1_title', 'wh_loc_type', 'wh_loc_flag_ship', 'wh_loc_flag_rec_po', 'wh_loc_flag_rec_non_po', 'wh_loc_flag_physical', 'wh_loc_flag_manual_txn_entry', 'wh_loc_flag_transfer', 'wh_flag_minus_onhand', 'wh_loc_transit_id1', 'wh_loc_transit_id2', 'wh_loc_damage_id1', 'wh_loc_damage_id2', 'wh_loc_txn_date', 'wh_loc_week_closing', 'wh_loc_month_closing', 'wh_loc_year_closing', 'wh_loc_flag_disposal', 'wh_flag_closing'];

    protected array $sortable = ['wh_region', 'wh_entity', 'wh_branch_id', 'wh_loc_id1', 'wh_loc_id2', 'wh_loc_name', 'wh_loc_short', 'wh_loc_remark', 'wh_loc_addr1', 'wh_loc_addr2', 'wh_loc_addr3', 'wh_loc_addr4', 'wh_zip_code', 'wh_city', 'wh_province', 'wh_district', 'wh_village', 'wh_loc_phone', 'wh_loc_fax', 'wh_loc_email', 'wh_loc_manager', 'wh_loc_contact_person1', 'wh_loc_cp1_title', 'wh_loc_type', 'wh_loc_flag_ship', 'wh_loc_flag_rec_po', 'wh_loc_flag_rec_non_po', 'wh_loc_flag_physical', 'wh_loc_flag_manual_txn_entry', 'wh_loc_flag_transfer', 'wh_flag_minus_onhand', 'wh_loc_transit_id1', 'wh_loc_transit_id2', 'wh_loc_damage_id1', 'wh_loc_damage_id2', 'wh_loc_txn_date', 'wh_loc_week_closing', 'wh_loc_month_closing', 'wh_loc_year_closing', 'wh_loc_flag_disposal', 'wh_flag_closing', 'created_at'];

    protected array $uniqueKey = ['wh_region', 'wh_entity', 'wh_branch_id', 'wh_loc_id1', 'wh_loc_id2'];

    protected array $rules = [
        'wh_region' => ['required', 'string', 'max:20'],
        'wh_entity' => ['required', 'string', 'max:20'],
        'wh_branch_id' => ['required', 'string', 'max:20'],
        'wh_loc_id1' => ['required', 'string', 'max:20'],
        'wh_loc_id2' => ['required', 'string', 'max:20'],
        'wh_loc_name' => ['nullable', 'string', 'max:50'],
        'wh_loc_short' => ['nullable', 'string', 'max:30'],
        'wh_loc_remark' => ['nullable', 'string', 'max:30'],
        'wh_loc_addr1' => ['nullable', 'string', 'max:50'],
        'wh_loc_addr2' => ['nullable', 'string', 'max:50'],
        'wh_loc_addr3' => ['nullable', 'string', 'max:50'],
        'wh_loc_addr4' => ['nullable', 'string', 'max:50'],
        'wh_zip_code' => ['nullable', 'string', 'max:5'],
        'wh_city' => ['nullable', 'string', 'max:15'],
        'wh_province' => ['nullable', 'string', 'max:15'],
        'wh_district' => ['nullable', 'string', 'max:15'],
        'wh_village' => ['nullable', 'string', 'max:15'],
        'wh_loc_phone' => ['nullable', 'string', 'max:15'],
        'wh_loc_fax' => ['nullable', 'string', 'max:15'],
        'wh_loc_email' => ['nullable', 'string', 'max:100'],
        'wh_loc_manager' => ['nullable', 'string', 'max:30'],
        'wh_loc_contact_person1' => ['nullable', 'string', 'max:30'],
        'wh_loc_cp1_title' => ['nullable', 'string', 'max:20'],
        'wh_loc_type' => ['required', 'string', 'max:9'],
        'wh_loc_flag_ship' => ['nullable', 'string', 'max:1'],
        'wh_loc_flag_rec_po' => ['nullable', 'string', 'max:1'],
        'wh_loc_flag_rec_non_po' => ['nullable', 'string', 'max:1'],
        'wh_loc_flag_physical' => ['nullable', 'string', 'max:1'],
        'wh_loc_flag_manual_txn_entry' => ['nullable', 'string', 'max:1'],
        'wh_loc_flag_transfer' => ['nullable', 'string', 'max:1'],
        'wh_flag_minus_onhand' => ['nullable', 'string', 'max:1'],
        'wh_loc_transit_id1' => ['nullable', 'string', 'max:20'],
        'wh_loc_transit_id2' => ['nullable', 'string', 'max:20'],
        'wh_loc_damage_id1' => ['nullable', 'string', 'max:20'],
        'wh_loc_damage_id2' => ['nullable', 'string', 'max:20'],
        'wh_loc_txn_date' => ['nullable', 'date'],
        'wh_loc_week_closing' => ['nullable', 'string', 'max:2'],
        'wh_loc_month_closing' => ['nullable', 'string', 'max:2'],
        'wh_loc_year_closing' => ['nullable', 'string', 'max:4'],
        'wh_loc_flag_disposal' => ['nullable', 'string', 'max:1'],
        'wh_flag_closing' => ['nullable', 'string', 'max:1'],
    ];
}
