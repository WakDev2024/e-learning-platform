<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Coupon */
class CouponResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'discount_percent' => $this->discount_percent,
            'expires_at' => $this->expires_at?->toISOString(),
            'is_active' => $this->is_active,
            'is_valid' => $this->isValid(),
        ];
    }
}
