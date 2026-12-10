<?php

namespace App\Models\GeneralMaster\SalesOrder\Expedisi;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ExpedisiMaster extends Model
{
    use HasUuids;

    protected $table = 'gm_expedisi_master';

    protected $fillable = [
        'em_expedisi_code', 'em_expedisi_name', 'em_expedisi_full_name', 'em_expedisi_type',
        'em_address1', 'em_address2', 'em_address3', 'em_address4', 'em_city',
        'em_phone', 'em_contact_person', 'em_email_name', 'created_by', 'updated_by',
    ];
}
